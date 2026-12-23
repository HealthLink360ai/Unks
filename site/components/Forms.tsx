"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

type Status = { state: "idle" | "sending" | "done" | "error"; message?: string };

async function post(url: string, data: Record<string, unknown>) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
  return json;
}

function formData(form: HTMLFormElement) {
  const fd = new FormData(form);
  const out: Record<string, unknown> = {};
  fd.forEach((v, k) => {
    if (k in out) out[k] = ([] as unknown[]).concat(out[k], v);
    else out[k] = v;
  });
  return out;
}

const INTERESTS: [string, string][] = [
  ["food", "Food"],
  ["home", "Home"],
  ["products", "Products"],
  ["events", "Events"],
  ["wellness", "Wellness"],
  ["building", "Building UNK'S"],
];

export function GuestListForm({
  compact = false,
  interest,
  source,
  waitlistProduct,
}: {
  compact?: boolean;
  interest?: string;
  source: string;
  waitlistProduct?: string;
}) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  if (status.state === "done") {
    return (
      <p className="notice" role="status">
        {waitlistProduct ? "You're on the waitlist. " : "You're on the Guest List. "}
        We&apos;ll be in touch.
      </p>
    );
  }
  return (
    <form
      className="gl-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus({ state: "sending" });
        try {
          const data = formData(e.currentTarget);
          await post("/api/guest-list", { ...data, source, waitlistProduct });
          track(waitlistProduct ? "waitlist_joined" : "guest_list_joined", { source, product: waitlistProduct });
          setStatus({ state: "done" });
        } catch (err) {
          setStatus({ state: "error", message: (err as Error).message });
        }
      }}
    >
      <div className={compact ? "" : "form-grid"}>
        {!compact && (
          <>
            <div className="field">
              <label htmlFor={`gl-name-${source}`}>First name</label>
              <input id={`gl-name-${source}`} name="name" required autoComplete="given-name" />
            </div>
            <div className="field">
              <label htmlFor={`gl-last-${source}`}>Last name</label>
              <input id={`gl-last-${source}`} name="last_name" required autoComplete="family-name" />
            </div>
          </>
        )}
        <div className="field full-row">
          <label htmlFor={`gl-email-${source}`}>Email</label>
          <input id={`gl-email-${source}`} name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      {compact ? (
        interest && <input type="hidden" name="interests" value={interest} />
      ) : (
        <fieldset className="field">
          <legend>What would you like to hear about?</legend>
          <div className="interest-grid">
            {INTERESTS.map(([v, l]) => (
              <label key={v} className="check">
                <input type="checkbox" name="interests" value={v} defaultChecked={v === interest} /> {l}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="check">
        <input type="checkbox" name="consent" value="yes" required />
        <span>Yes, send me letters from Unkle: launches, invitations and stories. Unsubscribe anytime.</span>
      </label>
      <div className="hp" aria-hidden>
        <label>
          Leave empty <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.state === "error" && <p className="notice error" role="alert">{status.message}</p>}
      <button className={`btn ${compact ? "full" : ""}`} disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending" : waitlistProduct ? "Join the waitlist" : "Join The Guest List"}
      </button>
    </form>
  );
}

export function RsvpForm({ token, eventSlug, plusOneAllowed, guestName }: { token: string; eventSlug: string; plusOneAllowed: boolean; guestName?: string | null }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [details, setDetails] = useState<{ address: string; time: string } | null>(null);
  const [waitlisted, setWaitlisted] = useState(false);

  if (status.state === "done") {
    return (
      <div className="rsvp-done" role="status">
        {details ? (
          <>
            <h2>We&apos;ll see you there.</h2>
            <p>Your place is held. Here are the details, for you and your guest only:</p>
            <dl className="details">
              <dt>When</dt>
              <dd>{details.time}</dd>
              <dt>Where</dt>
              <dd>{details.address}</dd>
            </dl>
            <p className="muted">Keep this page handy. These details are for you and your guest only.</p>
          </>
        ) : waitlisted ? (
          <>
            <h2>The evening is full.</h2>
            <p>You&apos;re first on the waitlist, and we&apos;ll write the moment a place opens.</p>
          </>
        ) : (
          <>
            <h2>Thank you for letting us know.</h2>
            <p>You&apos;ll be missed. We hope to welcome you at the next one.</p>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus({ state: "sending" });
        try {
          const data = formData(e.currentTarget);
          const res = await post("/api/rsvp", { ...data, token, eventSlug });
          track("rsvp_submitted", { event: eventSlug, attending });
          setDetails(res.details ?? null);
          setWaitlisted(!!res.waitlisted);
          setStatus({ state: "done" });
        } catch (err) {
          setStatus({ state: "error", message: (err as Error).message });
        }
      }}
    >
      <div className="form-grid">
        <div className="field">
          <label htmlFor="rsvp-name">Your name</label>
          <input id="rsvp-name" name="name" required autoComplete="name" defaultValue={guestName ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="rsvp-email">Email</label>
          <input id="rsvp-email" name="email" type="email" required autoComplete="email" />
        </div>
      </div>
      <fieldset className="field">
        <legend>Will you join us?</legend>
        <label className="check">
          <input type="radio" name="attending" value="yes" checked={attending === "yes"} onChange={() => setAttending("yes")} /> Joyfully accepts
        </label>
        <label className="check">
          <input type="radio" name="attending" value="no" checked={attending === "no"} onChange={() => setAttending("no")} /> Regretfully declines
        </label>
      </fieldset>
      {attending === "yes" && (
        <>
          {plusOneAllowed && (
            <div className="field">
              <label htmlFor="rsvp-plus">Guest&apos;s name (optional)</label>
              <input id="rsvp-plus" name="plus_one_name" />
            </div>
          )}
          <div className="field">
            <label htmlFor="rsvp-diet">Dietary considerations (optional)</label>
            <input id="rsvp-diet" name="dietary" placeholder="Allergies or preferences we should know about" />
          </div>
        </>
      )}
      <label className="check">
        <input type="checkbox" name="marketing_consent" value="yes" />
        <span>Also add me to The Guest List for future letters from Unkle. (Optional. Your RSVP does not sign you up.)</span>
      </label>
      <div className="hp" aria-hidden>
        <label>
          Leave empty <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.state === "error" && <p className="notice error" role="alert">{status.message}</p>}
      <button className="btn" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending" : "Send RSVP"}
      </button>
    </form>
  );
}

export function InquiryForm({ type }: { type: "catering" | "partnership" }) {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  if (status.state === "done") {
    return (
      <div className="notice" role="status">
        <strong>Thank you.</strong> Your inquiry has been received and Unkle&apos;s team will be in touch soon.
      </div>
    );
  }
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus({ state: "sending" });
        try {
          await post("/api/inquiry", { ...formData(e.currentTarget), type });
          track("inquiry_submitted", { type });
          setStatus({ state: "done" });
        } catch (err) {
          setStatus({ state: "error", message: (err as Error).message });
        }
      }}
    >
      <div className="form-grid">
        <Field id="name" label="Name" required auto="name" />
        <Field id="email" label="Email" type="email" required auto="email" />
        <Field id="phone" label="Phone" type="tel" auto="tel" />
        <Field id="organization" label="Organization (if applicable)" auto="organization" />
        <div className="field">
          <label htmlFor="iq-event_type">Type of occasion</label>
          <select id="iq-event_type" name="event_type" required defaultValue="">
            <option value="" disabled>Choose one</option>
            <option>Corporate catering</option>
            <option>Private dinner</option>
            <option>Culinary demonstration</option>
            <option>Chat &amp; Chew experience</option>
            <option>Holiday catering</option>
            <option>Special occasion</option>
            <option>Something else</option>
          </select>
        </div>
        <Field id="event_date" label="Event date" type="date" />
        <Field id="location" label="Location" />
        <Field id="guest_count" label="Estimated guest count" type="number" />
        <Field id="service" label="Service you need" placeholder="Drop-off, served dinner, chef demonstration..." />
        <Field id="budget" label="Estimated budget" placeholder="A range is fine" />
      </div>
      <div className="field">
        <label htmlFor="iq-dietary">Dietary considerations</label>
        <input id="iq-dietary" name="dietary" />
      </div>
      <div className="field">
        <label htmlFor="iq-message">Anything else we should know?</label>
        <textarea id="iq-message" name="message" />
      </div>
      <label className="check">
        <input type="checkbox" name="marketing_consent" value="yes" />
        <span>Also add me to The Guest List. (Optional.)</span>
      </label>
      <div className="hp" aria-hidden>
        <label>
          Leave empty <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.state === "error" && <p className="notice error" role="alert">{status.message}</p>}
      <button className="btn" disabled={status.state === "sending"}>
        {status.state === "sending" ? "Sending" : "Send inquiry"}
      </button>
    </form>
  );
}

function Field({ id, label, type = "text", required, auto, placeholder }: { id: string; label: string; type?: string; required?: boolean; auto?: string; placeholder?: string }) {
  return (
    <div className="field">
      <label htmlFor={`iq-${id}`}>{label}</label>
      <input id={`iq-${id}`} name={id} type={type} required={required} autoComplete={auto} placeholder={placeholder} />
    </div>
  );
}
