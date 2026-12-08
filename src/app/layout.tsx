import type { Metadata, Viewport } from "next";
import { Inter, Patrick_Hand } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { HOME_DESCRIPTION, RSS_ALTERNATE } from "@/lib/seo";
import { site } from "@/lib/site";
import { organizationLd, websiteLd } from "@/lib/structured-data";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const patrickHand = Patrick_Hand({
  variable: "--font-patrick-hand",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Defaults for routes without their own metadata (e.g. 404). Pages use buildMetadata().
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: How Money Really Works`,
    template: `%s | ${site.name}`,
  },
  description: HOME_DESCRIPTION,
  alternates: { types: RSS_ALTERNATE },
  openGraph: { siteName: site.name, locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${patrickHand.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <JsonLd data={organizationLd()} />
        <JsonLd data={websiteLd()} />
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-navy px-4 py-2 text-surface focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
