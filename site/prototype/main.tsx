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
import "./prototype.css";
import { Suspense, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { getPath, subscribe } from "./shims/router";
import { BagProvider } from "@/components/BagProvider";
import { SiteChrome } from "@/components/SiteChrome";
import { Room, RoomIndex } from "@/components/Room";
import { ArrivalRoom } from "@/components/Arrival";
import { Footer } from "@/components/Footer";
import { MarketView } from "@/components/MarketView";
import { ProductDetail } from "@/components/ProductDetail";
import { BagPage } from "@/components/BagPage";
import { SearchView } from "@/components/SearchView";
import { GuestListForm, RsvpForm } from "@/components/Forms";
import Preview from "@/app/preview/page";
import Catering from "@/app/catering/page";
import Events from "@/app/events/page";
import Account from "@/app/account/page";
import NotFound from "@/app/not-found";
import { getProduct } from "@/lib/catalog";
import { getEvent } from "@/lib/events";
import "./fake-api";

function House({ slug }: { slug: "welcome" | "eat" | "play" | "heal" | "building" }) {
  return (
    <main id="main" className="house-page">
      <Room slug={slug} />
      <RoomIndex slug={slug} />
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
  const e = getEvent("midnight-at-unkles")!;
  return (
    <main id="main" className="page invite-page">
      <div className="invite-card">
        <p className="kicker">{e.kicker}</p>
        <h1>{e.name}</h1>
        <p className="invite-date">{e.dateLabel}</p>
        <p className="lead">You are warmly invited to an intimate evening at Unkle&apos;s: the first taste of the Morning Ritual, good company and the turn of the year.</p>
        <p className="muted small">Prototype invitation. The address is shared once you accept.</p>
        <hr className="rule" />
        <RsvpForm token="preview-guest" eventSlug={e.slug} plusOneAllowed guestName={null} />
      </div>
    </main>
  );
}

function GuestList() {
  return (
    <Page>
      <section className="wrap section guest-list">
        <div>
          <p className="kicker">The Guest List</p>
          <h1>Your name is on the list.</h1>
          <p className="lead">Not a newsletter. An open door: the first word on everything happening at Unkle&apos;s.</p>
        </div>
        <div className="form-card">
          <GuestListForm source="guest-list-page" />
        </div>
      </section>
    </Page>
  );
}

function App() {
  const path = useSyncExternalStore(subscribe, getPath, getPath);
  const pathname = path.split("?")[0];
  const parts = pathname.split("/").filter(Boolean);
  let view: React.ReactNode;
  if (pathname === "/") view = <main id="main" className="house-page"><ArrivalRoom /><RoomIndex slug="arrival" /><Footer /></main>;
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
