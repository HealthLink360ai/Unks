import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GuestListForm } from "@/components/Forms";
import { EVENTS } from "@/lib/events";

export const metadata: Metadata = { title: "Events", description: "Dinners, tastings, workshops and gatherings at Unkle's." };

export default function Events() {
  return (
    <main id="main" className="page">
      <section className="market-hero">
        <div className="wrap">
          <p className="kicker">Play. · At Unkle&apos;s</p>
          <h1>Gatherings</h1>
          <p className="lead">Public experiences open here when they are announced. Some evenings are by invitation.</p>
        </div>
      </section>
      <section className="wrap section">
        {EVENTS.map((e) => (
          <article key={e.slug} className="event-row">
            <p className="kicker">{e.kicker}</p>
            <h2>{e.name}</h2>
            <p className="muted">{e.dateLabel}</p>
            <p>{e.summary}</p>
          </article>
        ))}
        <hr className="rule" />
        <div className="narrow-left">
          <h2>Hear about the next one</h2>
          <GuestListForm compact source="events-page" interest="events" />
        </div>
      </section>
      <Footer />
    </main>
  );
}
