#!/usr/bin/env node
/**
 * scrape-lucky8.mjs
 *
 * Crawls https://www.lucky8vapes.com/ (Ecwid Instant Site) and produces:
 *   - public/brand/lucky8-logo.<ext>                        header logo
 *   - public/products/<category>/<parent>--<flavor>.<ext>   product images
 *   - src/data/lucky8-scraped.json                          grouped data
 *
 * Scope (pitch prototype): 40–60 individual flavour listings, capped evenly
 * across Disposables / Nic Salt / Freebase / Vape Pods, grouped into parent
 * products. Leading "[Category]" tags are stripped from every title.
 *
 * Usage:  node scripts/scrape-lucky8.mjs   (or: npm.cmd run scrape)
 */

import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import * as cheerio from "cheerio";
import pLimit from "p-limit";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const BASE_URL = "https://www.lucky8vapes.com/";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BRAND_DIR = path.join(ROOT, "public", "brand");
const PRODUCTS_DIR = path.join(ROOT, "public", "products");
const DATA_FILE = path.join(ROOT, "src", "data", "lucky8-scraped.json");

const CONCURRENCY = 5;
const PER_CATEGORY_CAP = 13; // 4 × 13 = 52 listings (target window 40–60)
const MIN_TOTAL = 40;
const MAX_TOTAL = 60;
const NAV_TIMEOUT_MS = 30_000;
const ENRICH_BUDGET_MS = 20_000; // stop fetching product pages after this
const MIN_IMAGE_BYTES = 1_500;

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** Canonical categories. `tag` is the bracketed prefix used on the store. */
const CATEGORIES = [
  { id: "disposables", name: "Disposables", tag: "Disposables", nav: /disposable/i },
  { id: "nic-salt", name: "Nic Salt", tag: "Nic Salt", nav: /nic\s*salt/i },
  { id: "freebase", name: "Freebase", tag: "Freebase", nav: /freebase/i },
  { id: "vape-pods", name: "Vape Pods", tag: "Vape Pods", nav: /vape\s*pods?/i },
];
const TAG_TO_CATEGORY = new Map(CATEGORIES.map((c) => [c.tag.toLowerCase(), c]));

const TAG_RE = /^\s*\[([^\]]+)\]\s*/;
const PRICE_RE = /\$\s?([\d,]+(?:\.\d{1,2})?)\s*(CAD|USD)?/gi;
const BLOCKED_HOSTS =
  /google-analytics|googletagmanager|doubleclick|facebook\.net|connect\.facebook|hotjar|clarity\.ms|tiktok|pinterest|snapchat/i;

const limit = pLimit(CONCURRENCY);
const startedAt = Date.now();
const warnings = [];

// ---------------------------------------------------------------------------
// Generic helpers
// ---------------------------------------------------------------------------
const log = (...args) =>
  console.log(`[${((Date.now() - startedAt) / 1000).toFixed(1)}s]`, ...args);

function warn(msg) {
  warnings.push(msg);
  log("WARN", msg);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Collapse whitespace incl. NBSP. */
const clean = (s) => (s ?? "").replace(/[\u00a0\s]+/g, " ").trim();

/** Windows-safe, URL-safe slug. */
function slugify(s) {
  return (
    clean(s)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "item"
  );
}

function absUrl(href, base = BASE_URL) {
  if (!href) return null;
  const h = String(href).trim();
  if (!h || h.startsWith("data:") || h.startsWith("javascript:") || h === "#") return null;
  try {
    return new URL(h, base).toString();
  } catch {
    return null;
  }
}

/** Parse a srcset string → [{url, w}] sorted largest first. */
function parseSrcset(srcset, base) {
  if (!srcset) return [];
  return srcset
    .split(/,\s+(?=\S)/)
    .map((part) => {
      const [u, d] = part.trim().split(/\s+/);
      let w = 1;
      if (d?.endsWith("w")) w = parseFloat(d);
      else if (d?.endsWith("x")) w = parseFloat(d) * 1000; // density → rank
      return { url: absUrl(u, base), w: Number.isFinite(w) ? w : 1 };
    })
    .filter((c) => c.url)
    .sort((a, b) => b.w - a.w);
}

function bgUrl(style) {
  const m = /background(?:-image)?\s*:[^;]*url\((['"]?)(.*?)\1\)/i.exec(style ?? "");
  return m ? m[2] : null;
}

/** Reject tiny placeholders / spacers / data URIs. */
function isUsableImageUrl(u) {
  if (!u) return false;
  if (u.startsWith("data:")) return false;
  if (/placeholder|spacer|blank\.(gif|png)|1x1|pixel\.gif/i.test(u)) return false;
  return /^https?:\/\//i.test(u);
}

/**
 * Best (highest-res) image URL inside a cheerio element.
 * Priority: largest srcset/data-srcset → data-src/data-original → currentSrc → src → bg.
 */
function bestImageIn($, $el, base) {
  const candidates = [];
  $el.find("img, source").each((_, node) => {
    const $n = $(node);
    for (const attr of ["srcset", "data-srcset"]) {
      for (const c of parseSrcset($n.attr(attr), base)) candidates.push({ ...c, rank: 4 });
    }
    for (const attr of ["data-zoom-image", "data-src", "data-original", "data-lazy-src"]) {
      const u = absUrl($n.attr(attr), base);
      if (u) candidates.push({ url: u, w: 0, rank: 3 });
    }
    const cur = absUrl($n.attr("data-current-src"), base);
    if (cur) candidates.push({ url: cur, w: 0, rank: 2 });
    const src = absUrl($n.attr("src"), base);
    if (src) candidates.push({ url: src, w: 0, rank: 1 });
  });
  $el
    .find("[style*='background']")
    .addBack("[style*='background']")
    .each((_, node) => {
      const u = absUrl(bgUrl($(node).attr("style")), base);
      if (u) candidates.push({ url: u, w: 0, rank: 0 });
    });
  const usable = candidates.filter((c) => isUsableImageUrl(c.url));
  usable.sort((a, b) => b.rank - a.rank || b.w - a.w);
  return usable[0]?.url ?? null;
}

function parsePrices(text) {
  const prices = [];
  let currency = "CAD";
  for (const m of text.matchAll(PRICE_RE)) {
    const n = parseFloat(m[1].replace(/,/g, ""));
    if (Number.isFinite(n)) prices.push(n);
    if (m[2]) currency = m[2].toUpperCase();
  }
  return { prices, currency };
}

// ---------------------------------------------------------------------------
// Title parsing
// ---------------------------------------------------------------------------
/** Remove leading "[Category]" tag. Returns { tag, title }. */
function stripCategoryTag(raw) {
  const s = clean(raw);
  const m = TAG_RE.exec(s);
  return m ? { tag: clean(m[1]), title: clean(s.slice(m[0].length)) } : { tag: null, title: s };
}

/**
 * "ALLO Sync - Banana Ice (3pk)"  → { parent: "ALLO Sync", flavor: "Banana Ice", size: null, pack: "3pk" }
 * "12 Monkeys Salt - Kanzi 30mL"  → { parent: "12 Monkeys Salt", flavor: "Kanzi", size: "30mL", pack: null }
 * "Cloud Remedy - Double Double (Coffee Break) 30mL" keeps "(Coffee Break)" in the flavour.
 */
function parseTitle(title) {
  const t = clean(title);
  const sep = /\s+[-–—]\s+/.exec(t); // spaced dash only: "ALLO-X" stays intact
  let parent = sep ? t.slice(0, sep.index) : t;
  let rest = sep ? t.slice(sep.index + sep[0].length) : "";

  let pack = null;
  let size = null;
  const takePack = (s) => {
    const m = /\s*\((\d+\s*(?:pk|pack|pcs?|ct))\)\s*$/i.exec(s);
    if (!m) return s;
    pack = m[1].replace(/\s+/g, "").toLowerCase();
    return s.slice(0, m.index);
  };
  const takeSize = (s) => {
    const m = /\s*(\d+(?:\.\d+)?)\s*ml\s*$/i.exec(s);
    if (!m) return s;
    size = `${m[1]}mL`;
    return s.slice(0, m.index);
  };

  if (rest) rest = takePack(takeSize(takePack(rest)));
  else parent = takePack(takeSize(takePack(parent)));

  return { parent: clean(parent), flavor: clean(rest) || "Original", size, pack };
}

// ---------------------------------------------------------------------------
// Browser (Ecwid renders the storefront client-side)
// ---------------------------------------------------------------------------
async function newPage(browser) {
  const page = await browser.newPage();
  await page.setUserAgent(USER_AGENT);
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const type = req.resourceType();
    if (type === "font" || type === "media" || BLOCKED_HOSTS.test(req.url())) {
      req.abort().catch(() => {});
    } else {
      req.continue().catch(() => {});
    }
  });
  page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);
  return page;
}

/** Dismiss age-gate / cookie / warning overlays if present (never throws). */
async function dismissOverlays(page) {
  try {
    await page.evaluate(() => {
      const re = /^(yes|i am|i'm|enter|confirm|accept|agree|ok|got it|19\+|continue)\b/i;
      const nodes = document.querySelectorAll(
        "[class*='age'] button, [class*='cookie'] button, [class*='popup'] button, [role='dialog'] button",
      );
      for (const b of nodes) {
        const t = (b.textContent || "").trim();
        if (t && t.length < 40 && re.test(t)) b.click();
      }
    });
  } catch {
    /* ignore */
  }
}

/** Scroll down in steps so lazy-loaded tiles/images resolve. */
async function autoScroll(page, maxSteps = 40) {
  await page.evaluate(async (steps) => {
    await new Promise((resolve) => {
      let i = 0;
      const timer = setInterval(() => {
        window.scrollBy(0, Math.round(window.innerHeight * 0.9));
        i += 1;
        if (i >= steps || window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  }, maxSteps);
}

/** Load a JS-rendered Ecwid page and return fully rendered HTML. */
async function renderPage(browser, url) {
  const page = await newPage(browser);
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await dismissOverlays(page);
    await page
      .waitForFunction(
        () => /\[(Disposables|Nic Salt|Freebase|Vape Pods)\]/i.test(document.body?.innerText ?? ""),
        { timeout: NAV_TIMEOUT_MS, polling: 250 },
      )
      .catch(() => warn(`Timed out waiting for product tiles on ${url}`));
    await autoScroll(page);
    // Give lazy images a moment, then wait (bounded) for visible <img> to finish.
    await page
      .waitForFunction(
        () => [...document.images].filter((i) => i.loading !== "lazy" || i.getBoundingClientRect().top < 2000)
          .every((i) => i.complete),
        { timeout: 4_000, polling: 250 },
      )
      .catch(() => {});
    // Record what the browser actually picked (resolves srcset/lazy swaps).
    await page.evaluate(() => {
      for (const img of document.querySelectorAll("img")) {
        if (img.currentSrc && !img.currentSrc.startsWith("data:")) {
          img.setAttribute("data-current-src", img.currentSrc);
        }
      }
    });
    return { html: await page.content(), finalUrl: page.url() };
  } finally {
    await page.close().catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// Extraction (cheerio over rendered HTML)
// ---------------------------------------------------------------------------
function extractLogo($, base) {
  for (const sel of ["header", "[class*='header']", "nav"]) {
    const $scope = $(sel).first();
    if (!$scope.length) continue;
    const $img = $scope.find("img[class*='logo'], [class*='logo'] img, img").first();
    if ($img.length) {
      const u =
        parseSrcset($img.attr("srcset"), base)[0]?.url ||
        absUrl($img.attr("data-current-src"), base) ||
        absUrl($img.attr("data-src"), base) ||
        absUrl($img.attr("src"), base);
      if (isUsableImageUrl(u)) return { url: u };
    }
    const $svg = $scope.find("[class*='logo'] svg, svg[class*='logo']").first();
    if ($svg.length) return { inlineSvg: $.html($svg) };
  }
  for (const u of [
    $("meta[property='og:image']").attr("content"),
    $("link[rel='apple-touch-icon']").attr("href"),
  ]) {
    const abs = absUrl(u, base);
    if (isUsableImageUrl(abs)) return { url: abs };
  }
  return null;
}

function extractCategoryLinks($, base) {
  const found = new Map();
  // "Show All <Category>" links are the most precise; nav items are the fallback.
  const anchors = $("a[href]").toArray().map((a) => ({
    text: clean($(a).text()),
    href: absUrl($(a).attr("href"), base),
  }));
  for (const cat of CATEGORIES) {
    const showAll = anchors.find((a) => a.href && new RegExp(`^show all\\s+${cat.name}`, "i").test(a.text));
    const nav = anchors.find(
      (a) => a.href && a.text.length < 40 && cat.nav.test(a.text) && !/hardware|420|deal|new|show all/i.test(a.text),
    );
    const pick = showAll ?? nav;
    if (pick) found.set(cat.id, pick.href);
  }
  return found;
}

const ownText = ($, el) => clean($(el).clone().children().remove().end().text());

/** Locate card roots: known Ecwid selectors first, then a text-driven fallback. */
function findCardRoots($) {
  const known = $(".grid-product, .ins-tile__product, [class*='product-tile'], [data-product-id]")
    .filter((_, el) => TAG_RE.test(clean($(el).text())))
    .toArray();
  if (known.length) {
    // Keep outermost matches only
    return known.filter((el) => !known.some((o) => o !== el && $(o).find(el).length));
  }
  const roots = [];
  $("body *").each((_, el) => {
    if ($(el).is("script, style, noscript, title, option")) return;
    const t = ownText($, el);
    if (!TAG_RE.test(t)) return;
    let $card = $(el);
    for (let d = 0; d < 8; d += 1) {
      const $p = $card.parent();
      if (!$p.length || $p.is("body")) break;
      const taggedCount = $p.find("*").filter((_, n) => TAG_RE.test(ownText($, n))).length;
      if (taggedCount > 1) break;
      $card = $p;
    }
    roots.push($card.get(0));
  });
  return [...new Set(roots)];
}

function extractCards($, base, fallbackCategory = null) {
  const cards = [];
  for (const root of findCardRoots($)) {
    const $card = $(root);
    const titleEl = $card
      .find("*")
      .addBack()
      .toArray()
      .find((n) => TAG_RE.test(ownText($, n)));
    const rawTitle = titleEl ? ownText($, titleEl) : clean($card.find("[class*='title']").first().text());
    const { tag, title } = stripCategoryTag(rawTitle);
    if (!title) continue;
    const category = TAG_TO_CATEGORY.get(tag?.toLowerCase() ?? "") ?? (tag ? null : fallbackCategory);
    if (!category) continue; // e.g. [Hardware] tiles

    const href =
      absUrl($(titleEl ?? root).closest("a[href]").attr("href"), base) ||
      absUrl($card.find("a[href*='-p'], a[href]").first().attr("href"), base) ||
      absUrl($card.closest("a[href]").attr("href"), base);
    const text = clean($card.text());
    const { prices, currency } = parsePrices(text);
    const onSale = /on sale/i.test(text) && prices.length >= 2;

    cards.push({
      category,
      title,
      url: href,
      price: onSale ? Math.min(prices[0], prices[1]) : prices[0] ?? null,
      compareAtPrice: onSale ? Math.max(prices[0], prices[1]) : null,
      currency,
      inStock: !/sold out|out of stock/i.test(text),
      cardImage: bestImageIn($, $card, base),
    });
  }
  return cards;
}

function findJsonLdProduct($) {
  for (const s of $("script[type='application/ld+json']").toArray()) {
    try {
      const data = JSON.parse($(s).contents().text());
      const stack = Array.isArray(data) ? [...data] : [data];
      while (stack.length) {
        const item = stack.shift();
        if (!item || typeof item !== "object") continue;
        if (Array.isArray(item["@graph"])) stack.push(...item["@graph"]);
        const type = item["@type"];
        if (type === "Product" || (Array.isArray(type) && type.includes("Product"))) return item;
      }
    } catch {
      /* malformed JSON-LD — ignore */
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Network / files
// ---------------------------------------------------------------------------
async function fetchWithRetry(url, { accept = "*/*", attempts = 3, timeoutMs = 15_000 } = {}) {
  let lastErr;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      const res = await fetch(url, {
        headers: { "user-agent": USER_AGENT, accept, referer: BASE_URL },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
      });
      if (res.status === 429 || res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`);
        err.fatal = true;
        throw err;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (err.fatal) break;
      await sleep(400 * 2 ** (i - 1));
    }
  }
  throw new Error(`${url} → ${lastErr?.message ?? lastErr}`);
}

/** Server HTML of an Ecwid product page usually carries og:image + JSON-LD. */
async function enrichFromProductPage(url) {
  const res = await fetchWithRetry(url, { accept: "text/html" });
  const $ = cheerio.load(await res.text());
  const ld = findJsonLdProduct($);
  const offers = Array.isArray(ld?.offers) ? ld.offers[0] : ld?.offers;
  const ldImageRaw = Array.isArray(ld?.image) ? ld.image[0] : ld?.image;
  const ldImage = typeof ldImageRaw === "object" ? ldImageRaw?.url ?? ldImageRaw?.contentUrl : ldImageRaw;
  const ogImage = $("meta[property='og:image']").attr("content");
  const image = [ldImage, ogImage].map((u) => absUrl(u, url)).find(isUsableImageUrl) ?? null;
  const desc = clean(ld?.description || $("meta[property='og:description']").attr("content") || "");
  return {
    image,
    sku: ld?.sku ? String(ld.sku) : null,
    description: desc ? desc.slice(0, 300) : null,
    price: offers?.price != null ? Number(offers.price) : null,
    inStock: offers?.availability ? /InStock/i.test(offers.availability) : null,
  };
}

const EXT_BY_TYPE = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

async function writeAtomic(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, data);
  await fs.rename(tmp, file);
}

const toPublicPath = (file) =>
  "/" + path.relative(path.join(ROOT, "public"), file).split(path.sep).join("/");

const downloadedByUrl = new Map(); // remote URL → public path
const downloadedByHash = new Map(); // sha1 → public path

/** Download an image to <dir>/<baseName>.<ext>; returns "/brand/…" or "/products/…". */
async function downloadImage(remoteUrl, dir, baseName, { minBytes = MIN_IMAGE_BYTES } = {}) {
  if (downloadedByUrl.has(remoteUrl)) return downloadedByUrl.get(remoteUrl);
  const res = await fetchWithRetry(remoteUrl, {
    accept: "image/webp,image/png,image/jpeg,image/svg+xml,image/*;q=0.8",
  });
  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!type.startsWith("image/")) throw new Error(`not an image (${type || "unknown"})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < minBytes) throw new Error(`image too small (${buf.length}B)`);

  const hash = createHash("sha1").update(buf).digest("hex");
  if (downloadedByHash.has(hash)) {
    const existing = downloadedByHash.get(hash);
    downloadedByUrl.set(remoteUrl, existing);
    return existing;
  }
  const ext = EXT_BY_TYPE[type] ?? (path.extname(new URL(remoteUrl).pathname).slice(1) || "jpg");
  const file = path.join(dir, `${baseName}.${ext}`);
  await writeAtomic(file, buf);
  const publicPath = toPublicPath(file);
  downloadedByUrl.set(remoteUrl, publicPath);
  downloadedByHash.set(hash, publicPath);
  return publicPath;
}

// ---------------------------------------------------------------------------
// Selection & grouping
// ---------------------------------------------------------------------------
/**
 * Up to PER_CATEGORY_CAP listings per category. Flavours are taken round-robin
 * across parents for variety; picked flavours are regrouped under their parent.
 */
function selectListings(cards) {
  const selected = [];
  for (const cat of CATEGORIES) {
    const parents = new Map();
    for (const card of cards.filter((c) => c.category.id === cat.id)) {
      const parsed = parseTitle(card.title);
      const key = parsed.parent.toLowerCase();
      if (!parents.has(key)) parents.set(key, []);
      parents.get(key).push({ ...card, ...parsed });
    }
    for (const list of parents.values()) list.sort((a, b) => Number(b.inStock) - Number(a.inStock));

    const queues = [...parents.values()];
    const picked = [];
    while (picked.length < PER_CATEGORY_CAP && queues.some((q) => q.length)) {
      for (const q of queues) {
        if (picked.length >= PER_CATEGORY_CAP) break;
        const next = q.shift();
        if (next) picked.push(next);
      }
    }
    if (picked.length < 10) warn(`${cat.name}: only ${picked.length} listings found`);
    selected.push(...picked);
  }
  return selected.slice(0, MAX_TOTAL);
}

function groupListings(listings) {
  const groups = new Map();
  for (const l of listings) {
    const key = `${l.category.id}::${l.parent.toLowerCase()}`;
    if (!groups.has(key)) {
      groups.set(key, { id: `${l.category.id}-${slugify(l.parent)}`, category: l.category.id, name: l.parent, flavors: [] });
    }
    groups.get(key).flavors.push(l);
  }

  return [...groups.values()].map((g) => {
    const prices = g.flavors.map((f) => f.price).filter((p) => p != null);
    const sizes = new Set(g.flavors.map((f) => f.size));
    const packs = new Set(g.flavors.map((f) => f.pack));
    const usedSlugs = new Set();
    return {
      id: g.id,
      category: g.category,
      name: g.name,
      size: sizes.size === 1 ? [...sizes][0] : null,
      pack: packs.size === 1 ? [...packs][0] : null,
      currency: g.flavors[0]?.currency ?? "CAD",
      priceRange: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null,
      image: g.flavors.find((f) => f.image)?.image ?? null,
      description: g.flavors.find((f) => f.description)?.description ?? null,
      flavors: g.flavors.map((f) => {
        let slug = slugify(f.flavor);
        while (usedSlugs.has(slug)) slug = `${slug}-2`;
        usedSlugs.add(slug);
        return {
          name: f.flavor,
          slug,
          title: f.title, // full title with the [Category] tag already stripped
          size: f.size,
          pack: f.pack,
          price: f.price,
          compareAtPrice: f.compareAtPrice,
          inStock: f.inStock,
          sku: f.sku ?? null,
          image: f.image ?? null,
          sourceUrl: f.url ?? null,
          remoteImage: f.remoteImage ?? null,
        };
      }),
    };
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const withTimeout = (promise, ms, label) =>
  Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(`${label} timed out after ${ms}ms`)), ms)),
  ]);

/** Render home + category pages; returns { logo, cards, categorySources }. */
async function crawl() {
  log("Launching headless Chrome…");
  const browser = await puppeteer.launch({ headless: true, args: ["--disable-dev-shm-usage"] });
  let logo = null;
  const cards = [];
  const categorySources = {};
  try {
    log(`Rendering ${BASE_URL}`);
    const home = await renderPage(browser, BASE_URL);
    const $home = cheerio.load(home.html);

    const logoInfo = extractLogo($home, home.finalUrl);
    if (logoInfo?.inlineSvg) {
      await writeAtomic(path.join(BRAND_DIR, "lucky8-logo.svg"), logoInfo.inlineSvg);
      logo = { path: "/brand/lucky8-logo.svg", remote: null };
    } else if (logoInfo?.url) {
      try {
        const p = await downloadImage(logoInfo.url, BRAND_DIR, "lucky8-logo", { minBytes: 200 });
        logo = { path: p, remote: logoInfo.url };
      } catch (err) {
        warn(`Logo download failed: ${err.message}`);
      }
    } else {
      warn("No header logo found");
    }
    log(`Logo: ${logo?.path ?? "none"}`);

    const homeCards = extractCards($home, home.finalUrl);
    log(`Home page: ${homeCards.length} tagged product cards`);
    cards.push(...homeCards);

    // Category pages (parallel, time-boxed) add parent-product variety.
    const catLinks = extractCategoryLinks($home, home.finalUrl);
    await Promise.all(
      CATEGORIES.map((cat) =>
        limit(async () => {
          const url = catLinks.get(cat.id);
          if (!url) return warn(`No category link for ${cat.name}`);
          categorySources[cat.id] = url;
          try {
            const r = await withTimeout(renderPage(browser, url), 25_000, `Category ${cat.name}`);
            const found = extractCards(cheerio.load(r.html), r.finalUrl, cat);
            log(`${cat.name}: ${found.length} cards from ${url}`);
            cards.push(...found);
          } catch (err) {
            warn(`Category ${cat.name} skipped: ${err.message}`);
          }
        }),
      ),
    );
  } finally {
    await browser.close().catch(() => {});
  }
  return { logo, cards, categorySources };
}

async function main() {
  await Promise.all(
    [BRAND_DIR, PRODUCTS_DIR, path.dirname(DATA_FILE)].map((d) => fs.mkdir(d, { recursive: true })),
  );
  const { logo, cards: rawCards, categorySources } = await crawl();

  // Dedupe by product URL (fallback: category + title)
  const unique = new Map();
  for (const c of rawCards) {
    const key = c.url && /-p\d+|\/p\/\d+/i.test(c.url) ? c.url : `${c.category.id}::${c.title.toLowerCase()}`;
    if (!unique.has(key)) unique.set(key, c);
  }
  const cards = [...unique.values()];
  log(`Unique cards: ${cards.length}`);

  const listings = selectListings(cards);
  if (listings.length < MIN_TOTAL) warn(`Only ${listings.length} listings (target ${MIN_TOTAL}–${MAX_TOTAL})`);
  log(`Selected ${listings.length} listings`);

  // Enrich from product pages (high-res image, sku, stock) — time-boxed.
  const enrichDeadline = Date.now() + ENRICH_BUDGET_MS;
  let enriched = 0;
  await Promise.all(
    listings.map((l) =>
      limit(async () => {
        if (!l.url || Date.now() > enrichDeadline) return;
        try {
          const info = await enrichFromProductPage(l.url);
          if (info.image) l.remoteImage = info.image;
          if (info.sku) l.sku = info.sku;
          if (info.description) l.description = info.description;
          if (l.price == null && Number.isFinite(info.price)) l.price = info.price;
          if (info.inStock === false) l.inStock = false;
          enriched += 1;
        } catch (err) {
          warn(`Product page failed (${l.title}): ${err.message}`);
        }
      }),
    ),
  );
  log(`Enriched ${enriched}/${listings.length} listings from product pages`);

  // Download images locally (product-page high-res first, card image fallback).
  let imageOk = 0;
  await Promise.all(
    listings.map((l) =>
      limit(async () => {
        const candidates = [...new Set([l.remoteImage, l.cardImage].filter(isUsableImageUrl))];
        const dir = path.join(PRODUCTS_DIR, l.category.id);
        const base = `${slugify(l.parent)}--${slugify(l.flavor)}`;
        l.image = null;
        for (const u of candidates) {
          try {
            l.image = await downloadImage(u, dir, base);
            l.remoteImage = u;
            imageOk += 1;
            break;
          } catch (err) {
            warn(`Image failed (${l.title}): ${err.message}`);
          }
        }
        if (!l.image) warn(`No local image for ${l.title}`);
      }),
    ),
  );
  log(`Downloaded ${imageOk}/${listings.length} product images`);

  const products = groupListings(listings);
  const output = {
    source: BASE_URL,
    scrapedAt: new Date().toISOString(),
    brand: { name: "Lucky 8 Vapes", logo: logo?.path ?? null, remoteLogo: logo?.remote ?? null },
    categories: CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      sourceUrl: categorySources[c.id] ?? null,
      productCount: products.filter((p) => p.category === c.id).length,
      listingCount: listings.filter((l) => l.category.id === c.id).length,
    })),
    stats: {
      listings: listings.length,
      parentProducts: products.length,
      imagesDownloaded: imageOk,
      durationSec: Number(((Date.now() - startedAt) / 1000).toFixed(1)),
      warnings: warnings.length,
    },
    products,
  };
  await writeAtomic(DATA_FILE, JSON.stringify(output, null, 2) + "\n");

  console.log("\n=== Lucky 8 scrape summary ===");
  console.log(`Logo:      ${logo?.path ?? "NOT SAVED"}`);
  for (const c of output.categories) {
    console.log(`${c.name.padEnd(12)} ${String(c.listingCount).padStart(3)} listings in ${c.productCount} parent products`);
  }
  console.log(`Total:     ${listings.length} listings -> ${products.length} parents, ${imageOk} images`);
  console.log(`JSON:      ${path.relative(ROOT, DATA_FILE)}`);
  console.log(`Duration:  ${output.stats.durationSec}s, warnings: ${warnings.length}`);
}

process.on("SIGINT", () => {
  console.error("\nInterrupted.");
  process.exit(130);
});

main().catch((err) => {
  console.error("Scrape failed:", err);
  process.exit(1);
});
