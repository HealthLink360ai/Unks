// Answers the site's /api routes inside the browser so every form works in the prototype.
// Nothing leaves the page; submissions are kept in memory and listed in the console.
import { getProduct, isPurchasable } from "@/lib/catalog";

const saved: Record<string, unknown[]> = {};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const realFetch = window.fetch.bind(window);

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.startsWith("/api/")) return realFetch(input, init);
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const keep = (k: string) => { (saved[k] ||= []).push(body); console.info("[prototype] saved", k, body); };
  await new Promise((r) => setTimeout(r, 350));
  if (url === "/api/guest-list") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(body.email || ""))) return json({ error: "Please enter a valid email address." }, 400);
    if (body.consent !== "yes") return json({ error: "Please confirm you'd like to receive letters." }, 400);
    keep("guest_list");
    return json({ ok: true });
  }
  if (url === "/api/rsvp") {
    keep("registrations");
    const yes = body.attending === "yes";
    return json({ ok: true, details: yes ? { time: "Shared with confirmed guests", address: "Shared with confirmed guests" } : null });
  }
  if (url === "/api/inquiry") { keep("inquiries"); return json({ ok: true }); }
  if (url === "/api/checkout") {
    const lines = (body.lines || []) as { slug: string }[];
    if (lines.some((l) => !getProduct(l.slug) || !isPurchasable(getProduct(l.slug)!))) return json({ error: "Some items in your bag aren't available to order yet." }, 409);
    return json({ error: "This is the prototype: checkout opens once Stripe is connected. Your bag is saved." }, 503);
  }
  return json({ error: "Not found" }, 404);
};
