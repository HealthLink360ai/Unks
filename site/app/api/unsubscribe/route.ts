import { NextResponse } from "next/server";
import { clean, unsubscribeRow } from "@/lib/store";
import { blockInBrevo, checkEmailSignature } from "@/lib/email";

// Called by the /unsubscribe page and by mail apps' own one-click unsubscribe button.
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams;
  const email = clean(q.get("e"), 254).toLowerCase();
  if (!email || !checkEmailSignature(email, q.get("s") ?? "")) return NextResponse.json({ error: "This link isn't valid. Please use the link in your most recent letter." }, { status: 400 });
  try {
    await unsubscribeRow(email);
    await blockInBrevo(email);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "That didn't go through. Please try again in a moment." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
