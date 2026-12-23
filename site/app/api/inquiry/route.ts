import { NextResponse, after } from "next/server";
import { confirmInquiry } from "@/lib/email";
import { clean, insertRow, isEmail } from "@/lib/store";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (clean(b.company_site)) return NextResponse.json({ ok: true });
  const type = b.type === "partnership" ? "partnership" : "catering";
  const email = clean(b.email, 254).toLowerCase();
  const name = clean(b.name, 120);
  if (!name || !isEmail(email)) return NextResponse.json({ error: "Please add your name and a valid email." }, { status: 400 });
  const guests = parseInt(clean(b.guest_count, 6), 10);
  const row = {
    type,
    status: "new",
    name,
    email,
    phone: clean(b.phone, 40) || null,
    organization: clean(b.organization, 160) || null,
    event_type: clean(b.event_type, 80) || null,
    event_date: /^\d{4}-\d{2}-\d{2}$/.test(clean(b.event_date, 10)) ? clean(b.event_date, 10) : null,
    location: clean(b.location, 200) || null,
    guest_count: Number.isFinite(guests) && guests > 0 ? guests : null,
    service: clean(b.service, 300) || null,
    budget: clean(b.budget, 80) || null,
    dietary: clean(b.dietary, 500) || null,
    message: clean(b.message, 4000) || null,
    marketing_consent: b.marketing_consent === "yes",
  };
  try {
    await insertRow("inquiries", row);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "We couldn't send that just now. Please try again shortly." }, { status: 503 });
  }
  after(() => confirmInquiry(row));
  return NextResponse.json({ ok: true });
}
