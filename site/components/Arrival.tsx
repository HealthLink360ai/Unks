"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Room } from "./Room";

const VISITED = "unks_visited";

// The Arrival. First-time visitors see the storefront; returning visitors are taken
// straight to the Welcome Hall unless they asked for the street (?street=1).
export function ArrivalRoom() {
  const router = useRouter();
  const params = useSearchParams();
  useEffect(() => {
    let visited = false;
    try {
      visited = localStorage.getItem(VISITED) === "1";
      localStorage.setItem(VISITED, "1");
    } catch {}
    if (visited && !params.get("street") && !params.get("item")) router.replace("/house");
  }, [params, router]);

  return (
    <Room
      slug="arrival"
      intro={
        <>
          <div className="arrival-words">
            <h1 className="arrival-title">The Art of Living Well</h1>
            <div>
              <p className="kicker on-dark">UNK&apos;S by The Rich Unkle</p>
              <p className="arrival-pillars">Eat. Play. Heal.</p>
            </div>
          </div>
          <div className="arrival-actions">
            <Link href="/house" className="btn gold">
              Enter the house <span aria-hidden="true">→</span>
            </Link>
            <Link href="/market" className="btn ghost-dark">Shop the Market</Link>
          </div>
        </>
      }
    />
  );
}
