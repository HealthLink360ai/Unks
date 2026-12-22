import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "./globals.css";
import "./components.css";
import "./flagship.css";
import { BagProvider } from "@/components/BagProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { ConsentBar } from "@/components/ConsentBar";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://unksbytru.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "UNK'S by The Rich Unkle | Eat. Play. Heal. in Baltimore", template: "%s | UNK'S" },
  description:
    "Have you eaten? UNK'S is a Baltimore lifestyle house by The Rich Unkle. Walk through the rooms, shop the Morning Ritual and join the Guest List.",
  openGraph: { siteName: "UNK'S by The Rich Unkle", type: "website", locale: "en_US", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The UNK'S storefront at golden hour" }] },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  icons: { icon: "/favicon.svg" },
};

const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "UNK'S by The Rich Unkle",
  alternateName: "UNK'S by TRU",
  url: site,
  logo: `${site}/brand/unks-logo-gold.png`,
  slogan: "Eat. Play. Heal.",
  address: { "@type": "PostalAddress", addressLocality: "Baltimore", addressRegion: "MD", addressCountry: "US" },
};

export const viewport: Viewport = { themeColor: "#1B3A2D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{".enter{height:auto!important}.reveal{opacity:1!important}"}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
        <a href="#main" className="skip-link">Skip to content</a>
        <BagProvider>
          <SiteChrome />
          {children}
          <ConsentBar />
        </BagProvider>
      </body>
    </html>
  );
}
