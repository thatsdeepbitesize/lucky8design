# Lucky 8 Vapes — Design System

High-contrast editorial retail. Calm, confident, product-first. Tokens live in
`src/app/globals.css` (`@theme`) and are available as Tailwind utilities.

## Colour

| Token            | Hex       | Use                                                        |
| ---------------- | --------- | ---------------------------------------------------------- |
| `obsidian`       | `#11121B` | Nav, hero, footer, drawer, modal backgrounds               |
| `obsidian-800`   | `#1C1D2A` | Raised surfaces / dividers on obsidian                     |
| `obsidian-700`   | `#2A2B3B` | Hairlines on obsidian                                      |
| `alabaster`      | `#F8F5F0` | Product card surfaces                                      |
| `paper`          | `#EFEBE3` | Page canvas (so alabaster cards read as surfaces)          |
| `line`           | `#DDD6C9` | Hairlines on light surfaces                                |
| `gold`           | `#D4A843` | Primary CTAs, badges, progress, focus rings                |
| `gold-600`       | `#B88E2C` | CTA hover / pressed                                        |
| `ink` / `muted`  |           | Text on light surfaces                                     |
| `mist`           | `#A9ABB8` | Secondary text on obsidian                                 |

**Contrast rules**

- Gold text is allowed **only on obsidian**. Never gold text on alabaster/paper (≈2:1).
- Gold fills carry **obsidian** text.
- Restraint: roughly one gold element per viewport section.

## Typography

- **Plus Jakarta Sans** via `next/font/google` (`--font-jakarta`).
- Display: weight 800, uppercase, tracking `0.12–0.2em`.
- Body: weight 400/500, `text-sm`–`text-base`.
- **Every CAD price uses the `price` utility** (tabular, lining numerals) and
  is formatted with `formatCAD()` from `src/lib/catalog.ts`.
- `eyebrow` utility for small uppercase labels.

## Shape & motion

- Corners `rounded-sm` / `rounded-md`. Hairline borders, no heavy shadows.
- Motion is short (≤220ms) and disabled under `prefers-reduced-motion`.

## Hard rules

1. **No** neon, gradients, glows, or 3-column icon-box sections.
2. Product titles **never** render bracketed prefixes like `[Disposables]`,
   `[Nic Salt]`, `[Freebase]`, `[Vape Pods]`. Use `getCatalog()` data only.
3. **No hotlinking.** Images only from `/brand/` and `/products/`.
   Missing images render the obsidian/gold "8" monogram (`ProductImage`).
4. The Health Canada nicotine warning is always visible (sticky) and cannot be
   dismissed. Content is gated behind BC 19+ age verification.
5. The 180×180 logo renders at `h-10 w-10` max next to the text wordmark —
   never upscaled or stretched.
