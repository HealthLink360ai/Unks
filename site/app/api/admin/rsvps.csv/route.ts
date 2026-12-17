import { listRows } from "@/lib/store";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  const event = new URL(req.url).searchParams.get("event") || "midnight-at-unkles";
  const rows = await listRows("registrations", { event_slug: event });
  const cols = ["created_at", "name", "email", "status", "plus_one_name", "dietary", "marketing_consent"];
  const csv = [cols.join(","), ...rows.map((r: Record<string, unknown>) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="${event}-guests.csv"` } });
}
