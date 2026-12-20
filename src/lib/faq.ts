import { FREE_SHIPPING_THRESHOLD_CENTS, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

export interface FaqCta {
  label: string;
  href: string;
  external?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  /** Plain text: shown in the UI and reused verbatim in the FAQPage JSON-LD. */
  answer: string;
  cta: FaqCta;
}

const threshold = `$${FREE_SHIPPING_THRESHOLD_CENTS / 100} CAD`;

/** Core FAQs ported from the current lucky8vapes.com site. */
export const FAQS: readonly FaqItem[] = [
  {
    id: "products",
    question: "What products does Lucky 8 Vapes carry?",
    answer:
      "We offer a wide range of vaping products, including freebase and nicotine salt e-juices, disposable vapes, vape pods, mods, tanks, and accessories. Whether you're a beginner or an experienced vaper, we have everything you need to elevate your vaping experience.",
    cta: { label: "Check out our products", href: "/shop/disposables/" },
  },
  {
    id: "shipping",
    question: "Where does Lucky 8 Vapes ship to?",
    answer: `Lucky 8 Vapes ships exclusively within Canada. We offer free shipping on orders over ${threshold}; orders under ${threshold} incur a flat rate fee determined by your shipping zone.`,
    cta: { label: "Check out our shipping policy", href: "#faq-contact" },
  },
  {
    id: "rewards",
    question: "Does Lucky 8 Vapes offer promotions or loyalty rewards?",
    answer: `Yes! We frequently run promotions on popular products and have a loyalty program to reward our customers for their continued support. Follow us on social media ${INSTAGRAM_HANDLE}.`,
    cta: { label: `Follow ${INSTAGRAM_HANDLE}`, href: INSTAGRAM_URL, external: true },
  },
  {
    id: "delivery",
    question: "Does Lucky 8 Vapes offer Same-Day Delivery?",
    answer:
      "Yes, Lucky 8 Vapes offers same-day delivery from our Richmond and Cambie locations. To determine if your address falls within this delivery area, please refer to the postal code coverage guidelines provided on our website.",
    cta: { label: "Learn more", href: "#faq-contact" },
  },
];

/** schema.org FAQPage structured data built from the same source as the UI. */
export function buildFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
