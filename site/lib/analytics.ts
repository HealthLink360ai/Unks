"use client";

// Privacy-first analytics. Nothing is sent until the visitor accepts.
// Every event carries the visit mode so Explore and Shop journeys can be compared.

export type EventName =
  | "house_entered"
  | "room_viewed"
  | "hotspot_opened"
  | "product_viewed"
  | "added_to_bag"
  | "checkout_started"
  | "purchase_completed"
  | "guest_list_joined"
  | "rsvp_submitted"
  | "inquiry_submitted"
  | "waitlist_joined"
  | "map_opened";

const CONSENT_KEY = "unks_consent";
const MODE_KEY = "unks_mode";
const ID_KEY = "unks_anon";

function safeGet(store: Storage | undefined, key: string) {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}
function safeSet(store: Storage | undefined, key: string, value: string) {
  try {
    store?.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function getConsent(): "granted" | "denied" | null {
  if (typeof window === "undefined") return null;
  return safeGet(window.localStorage, CONSENT_KEY) as "granted" | "denied" | null;
}
export function setConsent(v: "granted" | "denied") {
  safeSet(window.localStorage, CONSENT_KEY, v);
}

/** "explore" once the visitor enters the house; otherwise "direct". */
export function markMode(mode: "explore" | "direct") {
  if (typeof window === "undefined") return;
  if (mode === "direct" && safeGet(window.sessionStorage, MODE_KEY) === "explore") return;
  safeSet(window.sessionStorage, MODE_KEY, mode);
}

export function track(event: EventName, props: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const mode = safeGet(window.sessionStorage, MODE_KEY) ?? "direct";
  const payload = { event, mode, path: window.location.pathname, ...props };
  if (process.env.NODE_ENV !== "production") console.debug("[analytics]", payload);
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || getConsent() !== "granted") return;
  let id = safeGet(window.localStorage, ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    safeSet(window.localStorage, ID_KEY, id);
  }
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  const body = JSON.stringify({ api_key: key, event, distinct_id: id, properties: payload });
  navigator.sendBeacon?.(`${host}/capture/`, body) ||
    fetch(`${host}/capture/`, { method: "POST", body, keepalive: true }).catch(() => {});
}
