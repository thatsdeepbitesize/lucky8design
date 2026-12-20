import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AgeGate } from "@/components/layout/AgeGate";
import { ComplianceBar } from "@/components/layout/ComplianceBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { MobileDock } from "@/components/layout/MobileDock";
import { UiProvider } from "@/context/UiContext";
import { AGE_GATE_BOOT_SCRIPT, SITE_NAME } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} | Vape Shop in Richmond & Vancouver, BC`, template: `%s · ${SITE_NAME}` },
  description:
    "Disposables, nic salt, freebase e-juice and vape pods. Pickup in Richmond and Cambie, free shipping over $100 CAD. Adults 19+ only.",
  // Staging: renders <meta name="robots" content="noindex, nofollow" />
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  themeColor: "#11121B",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Hides the age gate pre-paint for verified returning visitors. */}
        <script dangerouslySetInnerHTML={{ __html: AGE_GATE_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-sm focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-obsidian"
        >
          Skip to content
        </a>
        <CartProvider>
          <UiProvider>
            <div className="sticky top-0 z-40">
              <ComplianceBar />
              <SiteHeader />
            </div>
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
            <MobileDock />
            <CartDrawer />
            <AgeGate />
          </UiProvider>
        </CartProvider>
      </body>
    </html>
  );
}
