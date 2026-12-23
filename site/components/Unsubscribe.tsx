"use client";

import { useState } from "react";

// Asks for one click, because some mail apps open every link in a message to scan it.
export function Unsubscribe({ email, sig }: { email: string; sig: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function go() {
    setState("busy");
    setError("");
    const res = await fetch(`/api/unsubscribe?e=${encodeURIComponent(email)}&s=${encodeURIComponent(sig)}`, { method: "POST" }).catch(() => null);
    if (res?.ok) return setState("done");
    setError((await res?.json().catch(() => null))?.error ?? "That didn't go through. Please try again in a moment.");
    setState("idle");
  }
  if (!email || !sig)
    return (
      <>
        <h1>This link is incomplete.</h1>
        <p className="lead">Please use the unsubscribe link at the bottom of your most recent letter.</p>
      </>
    );
  return (
    <div aria-live="polite">
      {state === "done" ? (
        <>
          <h1>You&apos;re off the list.</h1>
          <p className="lead">No more letters to {email}. The door stays open.</p>
        </>
      ) : (
        <>
          <h1>Stop letters from Unkle?</h1>
          <p className="lead">We&apos;ll take {email} off the Guest List and any waitlists.</p>
          <button className="btn" onClick={go} disabled={state === "busy"}>{state === "busy" ? "One moment" : "Unsubscribe"}</button>
          {error && <p className="notice error" role="alert">{error}</p>}
        </>
      )}
    </div>
  );
}
