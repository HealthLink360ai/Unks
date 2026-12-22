// Single-file prototype: the same components as the Next.js site, routed in memory,
// with the server routes answered in the browser. Built by prototype/build.mjs.
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "../app/globals.css";
import "../app/components.css";
import "../app/flagship.css";
import "./prototype.css";
import { Suspense, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { getPath, subscribe } from "./shims/router";
import { BagProvider } from "@/components/BagProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { HomeEditorial, RoomEditorial } from "@/components/Editorial";
import { Footer } from "@/components/Footer";
import { MarketView } from "@/components/MarketView";
import { ProductDetail } from "@/components/ProductDetail";
import { BagPage } from "@/components/BagPage";
import { SearchView } from "@/components/SearchView";
import { InviteCard } from "@/components/InviteCard";
import { GuestListSplit } from "@/components/GuestListSplit";
import Preview from "@/app/preview/page";
import Catering from "@/app/catering/page";
import Events from "@/app/events/page";
import Account from "@/app/account/page";
import Privacy from "@/app/privacy/page";
import NotFound from "@/app/not-found";
import { getProduct } from "@/lib/catalog";
import { getEvent } from "@/lib/events";
import "./fake-api";

function House({ slug }: { slug: "welcome" | "eat" | "play" | "heal" | "building" }) {
  return (
    <main id="main" className="page ed-page">
      <RoomEditorial slug={slug} />
      <Footer />
    </main>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="page">
      {children}
      <Footer />
    </main>
  );
}

function Invite() {
  return <InviteCard event={getEvent("midnight-at-unkles")!} token="preview-guest" valid plusOneAllowed guestName={null} note="Prototype invitation. " />;
}

function GuestList() {
  return (
    <Page>
      <GuestListSplit />
    </Page>
  );
}

function App() {
  const path = useSyncExternalStore(subscribe, getPath, getPath);
  const pathname = path.split("?")[0];
  const parts = pathname.split("/").filter(Boolean);
  let view: React.ReactNode;
  if (pathname === "/") view = <main id="main" className="page ed-page"><HomeEditorial /><Footer /></main>;
  else if (pathname === "/house") view = <House key="welcome" slug="welcome" />;
  else if (parts[0] === "house" && ["eat", "play", "heal", "building"].includes(parts[1])) view = <House key={parts[1]} slug={parts[1] as "eat"} />;
  else if (pathname === "/market") view = <Page><MarketView /></Page>;
  else if (pathname === "/market/morning-ritual") view = <Page><MarketView collection="morning-ritual" /></Page>;
  else if (parts[0] === "products" && getProduct(parts[1] ?? "")) view = <Page><ProductDetail key={parts[1]} product={getProduct(parts[1])!} /></Page>;
  else if (pathname === "/bag") view = <Page><BagPage /></Page>;
  else if (pathname === "/search") view = <Page><SearchView /></Page>;
  else if (pathname === "/guest-list") view = <GuestList />;
  else if (parts[0] === "invite") view = <Invite />;
  else if (pathname === "/preview") view = <Preview />;
  else if (pathname === "/catering") view = <Catering />;
  else if (pathname === "/events") view = <Events />;
  else if (pathname === "/privacy") view = <Privacy />;
  else if (pathname === "/account") view = <Account />;
  else view = <NotFound />;
  return (
    <BagProvider>
      <SiteChrome />
      <Suspense>{view}</Suspense>
    </BagProvider>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
