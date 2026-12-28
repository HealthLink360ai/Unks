import "server-only";
import crypto from "crypto";
import { SITE, clean } from "./store";
import { emailHtml, emailText, firstNameFrom, type Letter } from "./emailTemplates";

// Email goes out through Brevo. Without BREVO_API_KEY and EMAIL_FROM nothing is sent and the site works as before.
// A failed email is logged and never fails a sign-up: the database row is the record.

const API = "https://api.brevo.com/v3";
const key = () => process.env.BREVO_API_KEY;
const from = () => process.env.EMAIL_FROM;
export const emailReady = () => Boolean(key() && from());

async function brevo(path: string, body: unknown) {
  const res = await fetch(`${process.env.BREVO_API_BASE || API}${path}`, {
    method: "POST",
    headers: { "api-key": key()!, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Brevo ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Runs email work, logging failures instead of throwing. */
async function quietly(what: string, work: () => Promise<void>) {
  if (!emailReady()) return;
  try {
    await work();
  } catch (e) {
    console.error(`[email] ${what}`, e);
  }
}

// ---------- Unsubscribe links: signed, so nobody can remove someone else ----------
const secret = () => process.env.EMAIL_LINK_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export function signEmail(email: string) {
  return crypto.createHmac("sha256", secret()).update(`unsubscribe:${email}`).digest("base64url");
}
export function checkEmailSignature(email: string, sig: string) {
  if (!secret()) return false;
  const a = Buffer.from(signEmail(email));
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const unsubscribeQuery = (email: string) => `e=${encodeURIComponent(email)}&s=${signEmail(email)}`;

async function send(to: string, letter: Letter, opts: { replyTo?: string; tag: string; list?: boolean }) {
  const unsubscribe = opts.list ? `${SITE}/unsubscribe?${unsubscribeQuery(to)}` : undefined;
  const postal = process.env.EMAIL_POSTAL_ADDRESS;
  await brevo("/smtp/email", {
    sender: { name: "Unkle at UNK'S", email: from() },
    to: [{ email: to }],
    replyTo: { email: opts.replyTo || process.env.EMAIL_REPLY_TO || from() },
    subject: letter.subject,
    htmlContent: emailHtml(letter, { site: SITE, unsubscribe, postal }),
    textContent: emailText(letter, { site: SITE, unsubscribe, postal }),
    tags: [opts.tag],
    ...(unsubscribe
      ? {
          headers: {
            "List-Unsubscribe": `<${SITE}/api/unsubscribe?${unsubscribeQuery(to)}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }
      : {}),
  });
}

/** Adds a consenting person to the Guest List in Brevo, where letters are written and sent. */
async function addToList(email: string, first?: string | null, last?: string | null) {
  const list = Number(process.env.BREVO_LIST_ID);
  const attributes: Record<string, string> = {};
  if (first) attributes.FIRSTNAME = first;
  if (last) attributes.LASTNAME = last;
  await brevo("/contacts", { email, attributes, updateEnabled: true, ...(list ? { listIds: [list] } : {}) });
}

export async function welcomeGuest(g: { email: string; first?: string | null; last?: string | null; product?: string | null; greet: boolean }) {
  await quietly("contact", () => addToList(g.email, g.first, g.last));
  if (!g.greet) return;
  const name = firstNameFrom(g.first);
  await quietly("welcome", () =>
    send(
      g.email,
      g.product
        ? {
            subject: `You're on the waitlist for ${g.product}`,
            heading: "Good taste. We'll save you a place.",
            paragraphs: [
              `${name ? `${name}, you're` : "You're"} on the waitlist for ${g.product}. When it's ready to order, you'll hear from us first.`,
              "You're on the Guest List too, so invitations and letters from Unkle will find their way to you.",
            ],
            button: { label: "Visit the Market", href: `${SITE}/market` },
          }
        : {
            subject: "Come on in. You're on the Guest List.",
            heading: name ? `Welcome, ${name}. Have you eaten?` : "Welcome. Have you eaten?",
            paragraphs: [
              "Around here, that's how we say hello. Your name is on the Guest List, so you'll hear about launches, invitations and what's happening at the house before anyone else.",
              "Until then, the door is open. Take a walk through the rooms.",
            ],
            button: { label: "Walk through the house", href: `${SITE}/house` },
          },
      { tag: g.product ? "waitlist" : "welcome", list: true },
    ),
  );
}

export async function confirmInquiry(i: Record<string, unknown> & { email: string; name: string }) {
  const name = firstNameFrom(i.name);
  await quietly("inquiry receipt", () =>
    send(
      i.email,
      {
        subject: "We have your inquiry",
        heading: name ? `Thank you, ${name}.` : "Thank you.",
        paragraphs: ["Your note reached us. We'll read it properly and write back about the details.", "If something changes in the meantime, just reply to this email."],
      },
      { tag: "inquiry-receipt" },
    ),
  );
  await notifyHouse(
    "New inquiry",
    Object.entries(i)
      .filter(([k, v]) => v !== null && v !== "" && !["status"].includes(k))
      .map(([k, v]) => [k.replace(/_/g, " "), v === true ? "yes" : v === false ? "no" : String(v)]),
    i.email,
  );
}

export async function confirmRsvp(r: {
  email: string;
  name: string;
  event: string;
  date: string;
  status: "attending" | "declined" | "waitlisted";
  plusOne?: string | null;
  dietary?: string | null;
  details?: { address: string; time: string } | null;
}) {
  const name = firstNameFrom(r.name);
  const letter: Letter =
    r.status === "attending"
      ? {
          subject: `You're expected: ${r.event}`,
          heading: name ? `We'll see you there, ${name}.` : "We'll see you there.",
          paragraphs: [`Your place at ${r.event} is saved.`],
          facts: [["Date", r.date], ...(r.details ? ([["Time", r.details.time], ["Address", r.details.address]] as [string, string][]) : [])],
          closing: "This is a private evening, so please keep the address to yourself. If your plans change, reply to this email.",
        }
      : r.status === "waitlisted"
        ? { subject: `You're on the waitlist: ${r.event}`, heading: "The house is full, for now.", paragraphs: ["Every place is taken, and you're on the waitlist. If one opens up, we'll write to you right away."] }
        : { subject: `Thank you for letting us know: ${r.event}`, heading: "We'll miss you.", paragraphs: ["Thank you for letting us know. We'll have you over another time."] };
  await quietly("rsvp", () => send(r.email, letter, { tag: "rsvp" }));
  await notifyHouse(
    `RSVP: ${r.status}`,
    [["name", r.name], ["email", r.email], ["guest", r.plusOne || "none"], ["dietary", r.dietary || "none"]],
    r.email,
  );
}

/** Tells the house. Goes to EMAIL_NOTIFY (falls back to the sender's own inbox). */
async function notifyHouse(subject: string, facts: [string, string][], replyTo: string) {
  await quietly("notify", () =>
    send(process.env.EMAIL_NOTIFY || from()!, { subject, heading: subject, paragraphs: ["Reply to this email to answer them directly."], facts }, { replyTo, tag: "house" }),
  );
}

/** Stops letters at Brevo as well. Throws, so the visitor is told if it did not work. */
export async function blockInBrevo(email: string) {
  if (!key()) return;
  await brevo("/contacts", { email: clean(email, 254), emailBlacklisted: true, updateEnabled: true });
}

export async function sendNye(to:string, first:string, count:number, instructions:string|null) {
  if (!emailReady()) return false;
  await send(to, {
    subject: instructions ? "Your invitation | The Year of the Goat" : "Waitlist | The Year of the Goat",
    heading: instructions ? "I saved you a seat, "+first+"." : "You’re on the waitlist, "+first+".",
    paragraphs: instructions ? ["Your RSVP is confirmed for "+count+".", instructions] : ["We’ll reach out if space opens up for your party."],
    closing: instructions ? "Please keep these details between us. See you at ten, The Rich Unkle" : "The Rich Unkle"
  }, {tag:"rsvp"});
  return true;
}
