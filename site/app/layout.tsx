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
import { BagProvider } from "@/components/BagProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { ConsentBar } from "@/components/ConsentBar";

const site = process.env.NEXT_PUBLIC_SITE_URL || "https://unksbytru.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "UNK'S by The Rich Unkle · Eat. Play. Heal.", template: "%s · UNK'S" },
  description:
    "The virtual flagship of UNK'S, a Baltimore lifestyle house by The Rich Unkle. Explore the house, shop the Morning Ritual and join The Guest List.",
  openGraph: { siteName: "UNK'S by The Rich Unkle", type: "website", locale: "en_US" },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#1B3A2D", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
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
