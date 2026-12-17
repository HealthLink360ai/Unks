"use client";

import { useEffect, useState } from "react";
import { getConsent, setConsent } from "@/lib/analytics";

// A single, quiet consent card. No popups, no repeated asks.
export function ConsentBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && getConsent() === null) setShow(true);
  }, []);
  if (!show) return null;
  return (
    <div className="consent" role="region" aria-label="Analytics choice">
      <p>May we count visits to improve the house? No ads, no selling data.</p>
      <div>
        <button className="btn secondary" onClick={() => { setConsent("denied"); setShow(false); }}>No thanks</button>
        <button className="btn" onClick={() => { setConsent("granted"); setShow(false); }}>Allow</button>
      </div>
    </div>
  );
}
