import Link from "next/link";
import { RsvpForm } from "./Forms";
import { Logo } from "./Logo";
import type { EventInfo } from "@/lib/events";

// The engraved-style invitation. Shared by /invite/[token] and the prototype.
export function InviteCard({ event, token, guestName, plusOneAllowed, valid, note }: { event: EventInfo; token: string; guestName?: string | null; plusOneAllowed: boolean; valid: boolean; note?: string }) {
  return (
    <main id="main" className="page invite-page">
      <div className="invite-card">
        <span className="wax-seal" aria-hidden="true">U</span>
        {valid ? (
          <>
            <div className="invite-head">
              <Logo tone="gold" height={84} />
              <p className="kicker">{event.kicker}</p>
              <p className="invite-text">
                {guestName ? `${guestName}, you` : "You"} are warmly invited to an intimate evening at Unkle&apos;s: the first taste of the Morning
                Ritual, good company and the turn of the year.
              </p>
              <h1 className="invite-title">{event.name}</h1>
              <div className="invite-rule" aria-hidden="true"><span /><i /><span /></div>
              <p className="invite-date">{event.dateLabel}</p>
              <p className="micro">By invitation only. {note ?? ""}The address is shared once you accept.</p>
            </div>
            <hr className="rule" />
            <RsvpForm token={token} eventSlug={event.slug} plusOneAllowed={plusOneAllowed} guestName={guestName} />
          </>
        ) : (
          <div className="invite-head">
            <Logo tone="gold" height={84} />
            <p className="kicker">Private event</p>
            <h1 className="invite-title small-title">We couldn&apos;t find that invitation.</h1>
            <p>Please use the personal link from your invitation. If it still doesn&apos;t work, reply to the message it came in.</p>
            <Link href="/guest-list" className="btn secondary">Join The Guest List</Link>
          </div>
        )}
      </div>
      <p className="invite-foot">This page is personal to you. Please don&apos;t share the link.</p>
    </main>
  );
}
