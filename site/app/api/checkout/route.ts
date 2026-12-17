import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct, isPurchasable } from "@/lib/catalog";

// Prices and availability are always re-read on the server; the browser only sends slugs and quantities.
// Inventory reservation and bundle deductions move to Supabase in Milestone 2 (see migrations).

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const lines = Array.isArray(body?.lines) ? body.lines : [];
  const items = lines
    .map((l: { slug?: unknown; qty?: unknown }) => ({ p: getProduct(String(l.slug)), qty: Math.min(Math.max(parseInt(String(l.qty), 10) || 0, 0), 10) }))
    .filter((l: { p: ReturnType<typeof getProduct>; qty: number }) => l.p && l.qty > 0);
  if (items.length === 0) return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  const unavailable = items.filter((l: { p: NonNullable<ReturnType<typeof getProduct>> }) => !isPurchasable(l.p));
  if (unavailable.length) return NextResponse.json({ error: "Some items in your bag aren't available to order yet." }, { status: 409 });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Checkout opens once payments are connected. Your bag is saved.", code: "payments_not_configured" },
      { status: 503 },
    );
  }
  const stripe = new Stripe(key);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: items.map((l: { p: NonNullable<ReturnType<typeof getProduct>>; qty: number }) => ({
      quantity: l.qty,
      price_data: {
        currency: "usd",
        unit_amount: l.p.priceCents,
        product_data: { name: l.p.name, metadata: { slug: l.p.slug, sku: l.p.sku } },
      },
    })),
    shipping_address_collection: { allowed_countries: ["US"] },
    automatic_tax: { enabled: process.env.STRIPE_TAX === "true" },
    success_url: `${origin}/bag?status=success&session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/bag?status=cancelled`,
    metadata: { channel: "web" },
  });
  return NextResponse.json({ url: session.url });
}
