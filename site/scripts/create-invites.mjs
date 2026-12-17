// Creates private invitation links for Midnight at Unkle's.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run invites -- guests.csv
// guests.csv columns: name,email,plus_one (yes/no). Prints one personal link per guest.
// Only a hash of each token is stored, so a leaked database cannot be used to RSVP.
import { readFileSync } from "fs";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2];
if (!file) {
  console.error("Usage: npm run invites -- guests.csv");
  process.exit(1);
}
const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://unksbytru.com";
const sb = createClient(url, key, { auth: { persistSession: false } });
const rows = readFileSync(file, "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.split(",").map((c) => c.trim()));
for (const [name, email, plus] of rows) {
  const token = crypto.randomBytes(18).toString("base64url");
  const token_hash = crypto.createHash("sha256").update(token).digest("hex");
  const { error } = await sb.from("invitations").insert({
    event_slug: "midnight-at-unkles", token_hash, guest_name: name || null, email: email || null, plus_one_allowed: (plus || "yes").toLowerCase() !== "no",
  });
  if (error) console.error(`${name}: ${error.message}`);
  else console.log(`${name},${email},${site}/invite/${token}`);
}
