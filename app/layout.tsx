import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Providers } from "@/components/site/Providers";
import { SITE } from "@/lib/site";
import "./globals.css";

// Montserrat is the brand typeface (brand guidelines, Typography).
const montserrat = localFont({
  src: [
    { path: "./fonts/Montserrat-latin.woff2", style: "normal" },
    { path: "./fonts/Montserrat-Italic-latin.woff2", style: "italic" },
  ],
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${SITE.name} | ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  // Pre-launch: prices, hours and bookings are still placeholders, so search
  // engines are asked to stay away. Remove this line and app/robots.ts to launch.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <a
            href="#main"
            className="brushed-gold sr-only z-50 rounded-control px-4 py-3 text-body-sm font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to Main Content
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
