import { NextResponse, after } from "next/server";
import { confirmRsvp, welcomeGuest } from "@/lib/email";
import { clean, findInvitation, insertRow, isEmail, listRows } from "@/lib/store";
import { getEvent, privateEventDetails } from "@/lib/events";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (clean(body.company_site)) return NextResponse.json({ ok: true });
  const eventSlug = clean(body.eventSlug, 80);
  const event = getEvent(eventSlug);
  const invite = event ? await findInvitation(clean(body.token, 200), eventSlug) : null;
  if (!event || !invite) return NextResponse.json({ error: "This invitation link isn't valid. Please check the link in your invitation." }, { status: 403 });
  const email = clean(body.email, 254).toLowerCase();
  const name = clean(body.name, 120);
  if (!name || !isEmail(email)) return NextResponse.json({ error: "Please add your name and a valid email." }, { status: 400 });
  let attending = body.attending === "yes";
  let waitlisted = false;
  if (attending) {
    // Capacity is enforced on the server: guests past capacity are waitlisted.
    const existing = (await listRows("registrations", { event_slug: eventSlug })) as { status: string; plus_one_name: string | null }[];
    const heads = existing.filter((r) => r.status === "attending").reduce((n, r) => n + 1 + (r.plus_one_name ? 1 : 0), 0);
    const want = 1 + (invite.plus_one_allowed && clean(body.plus_one_name, 120) ? 1 : 0);
    if (heads + want > event.capacity) {
      attending = false;
      waitlisted = true;
    }
  }
  try {
    await insertRow("registrations", {
      event_slug: eventSlug,
      invitation_id: invite.id === "demo" ? null : invite.id,
      name,
      email,
      status: waitlisted ? "waitlisted" : attending ? "attending" : "declined",
      plus_one_name: attending && invite.plus_one_allowed ? clean(body.plus_one_name, 120) || null : null,
      dietary: attending ? clean(body.dietary, 500) || null : null,
      marketing_consent: body.marketing_consent === "yes",
    });
    if (body.marketing_consent === "yes") {
      await insertRow("guest_list", {
        email,
        first_name: name.split(" ")[0] || null,
        interests: ["events"],
        source: `rsvp-${eventSlug}`,
        marketing_consent: true,
        consent_at: new Date().toISOString(),
        waitlist_product: null,
      });
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "We couldn't save your RSVP just now. Please try again shortly." }, { status: 503 });
  }
  const details = attending ? privateEventDetails(eventSlug) : null;
  after(async () => {
    await confirmRsvp({
      email,
      name,
      event: event.name,
      date: event.dateLabel,
      status: waitlisted ? "waitlisted" : attending ? "attending" : "declined",
      plusOne: attending && invite.plus_one_allowed ? clean(body.plus_one_name, 120) : null,
      dietary: attending ? clean(body.dietary, 500) : null,
      details,
    });
    if (body.marketing_consent === "yes") await welcomeGuest({ email, first: name.split(" ")[0], greet: false });
  });
  // Private details are only released after a valid, attending RSVP.
  return NextResponse.json({ ok: true, waitlisted, details });
}
