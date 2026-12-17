import { listRows, storageMode } from "@/lib/store";
import { getEvent } from "@/lib/events";

export const dynamic = "force-dynamic";
export const metadata = { title: "RSVPs · UNK'S admin", robots: { index: false } };

export default async function RsvpAdmin() {
  const event = getEvent("midnight-at-unkles")!;
  const rows = (await listRows("registrations", { event_slug: event.slug })) as Record<string, string | boolean | null>[];
  const attending = rows.filter((r) => r.status === "attending");
  const heads = attending.reduce((n, r) => n + 1 + (r.plus_one_name ? 1 : 0), 0);
  return (
    <main id="main" className="page">
      <div className="wrap section admin">
        <p className="kicker">Admin · {storageMode() === "supabase" ? "Live database" : "Local prototype data"}</p>
        <h1>{event.name}</h1>
        <p>
          <strong>{heads}</strong> of {event.capacity} places · {attending.length} accepted · {rows.length - attending.length} declined
        </p>
        <p><a className="btn secondary" href={`/api/admin/rsvps.csv?event=${event.slug}`}>Export guest list (CSV)</a></p>
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Reply</th><th>Guest</th><th>Dietary</th><th>Guest List</th><th>Received</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={7} className="muted">No RSVPs yet.</td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{r.name}</td>
                <td>{r.email}</td>
                <td>{r.status === "attending" ? "Accepts" : "Declines"}</td>
                <td>{r.plus_one_name || ""}</td>
                <td>{r.dietary || ""}</td>
                <td>{r.marketing_consent ? "Yes" : "No"}</td>
                <td>{r.created_at ? new Date(String(r.created_at)).toLocaleString("en-US", { timeZone: "America/New_York" }) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
