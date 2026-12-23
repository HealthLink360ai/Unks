import { NextResponse } from "next/server";
import { clean, insertRow, isEmail } from "@/lib/store";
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
  try {
    await insertRow("guest_list", {
      email,
      first_name: clean(body.name, 80) || null,
      ...(lastName ? { last_name: lastName } : {}),
      interests,
      source: clean(body.source, 80) || "site",
      marketing_consent: true,
      consent_at: new Date().toISOString(),
      waitlist_product: product && getProduct(product) ? product : null,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "We couldn't save that just now. Please try again shortly." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
