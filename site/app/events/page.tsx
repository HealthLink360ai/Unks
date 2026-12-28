import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GuestListForm } from "@/components/Forms";
import { upcomingEvents } from "@/lib/events";

export const metadata: Metadata = { title: "Events", description: "Dinners, tastings, workshops and gatherings at Unkle's." };

// Refresh hourly so past events leave the page by themselves.
export const revalidate = 3600;

export default function Events() {
  const events = upcomingEvents();
  return (
    <main id="main" className="page">
      <section className="page-head">
        <div className="wrap-wide">
          <h1>Gatherings worth getting dressed for.</h1>
          <p className="lead">Dinners, tastings, workshops and cultural evenings. Some are open to everyone, some are by invitation.</p>
        </div>
      </section>
      <section className="wrap-wide events-body">
        <div>
        {events.length === 0 && <p className="lead">Nothing on the calendar just yet. The Guest List hears first.</p>}
        {events.map((e) => (
          <article key={e.slug} className="event-row">
            <p className="nye-kicker">{e.kicker}</p>
            <h2>{e.name}</h2>
            <p className="nye-date">{e.dateLabel}</p>
            <p>{e.summary}</p>
            {e.slug==="midnight-at-unkles" && <a className="btn" href="/events/the-year-of-the-goat">RSVP with passcode</a>}
          </article>
        ))}
        </div>
        <div className="events-side">
          <h2>Hear about the next one</h2>
          <GuestListForm compact source="events-page" interest="events" />
        </div>
      </section>
      <Footer />
    </main>
  );
}
