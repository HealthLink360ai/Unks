import type { Metadata } from "next";
import Link from "next/link";
import { RsvpForm } from "@/components/Forms";
import { getEvent } from "@/lib/events";
import { findInvitation } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your invitation", robots: { index: false, follow: false } };

export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = getEvent("midnight-at-unkles")!;
  const invite = await findInvitation(token, event.slug);
  return (
    <main id="main" className="page invite-page">
      <div className="invite-card">
        {invite ? (
          <>
            <p className="kicker">{event.kicker}</p>
            <h1>{event.name}</h1>
            <p className="invite-date">{event.dateLabel}</p>
            <p className="lead">
              {invite.guest_name ? `${invite.guest_name}, you` : "You"} are warmly invited to an intimate evening at Unkle&apos;s: the first taste of the
              Morning Ritual, good company and the turn of the year.
            </p>
            <p className="muted small">The address is shared once you accept.</p>
            <hr className="rule" />
            <RsvpForm token={token} eventSlug={event.slug} plusOneAllowed={invite.plus_one_allowed} guestName={invite.guest_name} />
          </>
        ) : (
          <>
            <p className="kicker">Private event</p>
            <h1>We couldn&apos;t find that invitation.</h1>
            <p>Please use the personal link from your invitation. If it still doesn&apos;t work, reply to the message it came in.</p>
            <Link href="/guest-list" className="btn secondary">Join The Guest List</Link>
          </>
        )}
      </div>
    </main>
  );
}
