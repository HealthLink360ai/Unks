import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// Writes go to Supabase when it is configured. Without it (local prototype), rows are
// appended to .data/<table>.jsonl so every flow can be tested end to end.

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.unksbytru.com").replace(/\/$/, "");

export const storageMode = () => (supabase() ? "supabase" : "local");

const DATA_DIR = path.join(process.cwd(), ".data");

export async function insertRow(table: string, row: Record<string, unknown>) {
  const sb = supabase();
  if (sb) {
    const { error } = await sb.from(table).insert(row);
    if (error) throw new Error(`${table}: ${error.message}`);
    return;
  }
  if (process.env.VERCEL) throw new Error("Database is not connected yet.");
  await fs.mkdir(DATA_DIR, { recursive: true });
  const line = JSON.stringify({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...row });
  await fs.appendFile(path.join(DATA_DIR, `${table}.jsonl`), line + "\n");
}

export async function listRows(table: string, filter?: Record<string, string>) {
  const sb = supabase();
  if (sb) {
    let q = sb.from(table).select("*").order("created_at", { ascending: false });
    for (const [k, v] of Object.entries(filter ?? {})) q = q.eq(k, v);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return data ?? [];
  }
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, `${table}.jsonl`), "utf8");
    return raw
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l))
      .filter((r) => Object.entries(filter ?? {}).every(([k, v]) => r[k] === v))
      .reverse();
  } catch {
    return [];
  }
}

/** Stops marketing for every sign-up made with this address. */
export async function unsubscribeRow(email: string) {
  const sb = supabase();
  if (!sb) {
    if (process.env.VERCEL) throw new Error("Database is not connected yet.");
    return insertRow("unsubscribes", { email });
  }
  const { error } = await sb.from("guest_list").update({ marketing_consent: false, unsubscribed_at: new Date().toISOString() }).eq("email", email);
  if (error) throw new Error(`guest_list: ${error.message}`);
}

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/** Returns the invitation if the token is valid for this event. */
export async function findInvitation(token: string, eventSlug: string) {
  const sb = supabase();
  if (sb) {
    const { data } = await sb
      .from("invitations")
      .select("id, guest_name, email, plus_one_allowed, event_slug, revoked")
      .eq("token_hash", hashToken(token))
      .eq("event_slug", eventSlug)
      .maybeSingle();
    if (!data || data.revoked) return null;
    return data as { id: string; guest_name: string | null; email: string | null; plus_one_allowed: boolean };
  }
  const demo = process.env.DEMO_INVITE_TOKEN || "preview-guest";
  if (token && token === demo) return { id: "demo", guest_name: null, email: null, plus_one_allowed: true };
  return null;
}

export function clean(v: unknown, max = 500) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function isEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;
}
