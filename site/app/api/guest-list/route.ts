import { NextResponse, after } from "next/server";
import { welcomeGuest } from "@/lib/email";
import { clean, insertRow, isEmail, listRows } from "@/lib/store";
import { getProduct } from "@/lib/catalog";

const ALLOWED = ["food", "home", "products", "events", "wellness", "building"];

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (clean(body.company_site)) return NextResponse.json({ ok: true }); // honeypot
  const email = clean(body.email, 254).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (body.consent !== "yes") return NextResponse.json({ error: "Please confirm you'd like to receive letters." }, { status: 400 });
  const interests = ([] as unknown[]).concat(body.interests ?? []).map((v) => clean(v, 20)).filter((v) => ALLOWED.includes(v));
  const product = clean(body.waitlistProduct, 80);
  const lastName = clean(body.last_name, 80);
  const firstName = clean(body.name, 80) || null;
  const waitlist = product ? getProduct(product) : undefined;
  let greet = true;
  try {
    // One email per address and product, so the form can't be used to fill someone's inbox.
    const before = (await listRows("guest_list", { email })) as { waitlist_product: string | null }[];
    greet = !before.some((r) => (r.waitlist_product ?? null) === (waitlist?.slug ?? null)) && before.length < 8;
    const row = {
      email,
      first_name: firstName,
      interests,
      source: clean(body.source, 80) || "site",
      marketing_consent: true,
      consent_at: new Date().toISOString(),
      waitlist_product: waitlist?.slug ?? null,
    };
    try {
      await insertRow("guest_list", lastName ? { ...row, last_name: lastName } : row);
    } catch (e) {
      // Until the last_name migration has been run, keep the full name in first_name rather than lose the sign-up.
      if (!lastName || !String(e).includes("last_name")) throw e;
      await insertRow("guest_list", { ...row, first_name: [firstName, lastName].filter(Boolean).join(" ") });
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "We couldn't save that just now. Please try again shortly." }, { status: 503 });
  }
  after(() => welcomeGuest({ email, first: firstName, last: lastName, product: waitlist?.name, greet }));
  return NextResponse.json({ ok: true });
}
