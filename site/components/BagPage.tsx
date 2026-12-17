"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { formatPrice, getProduct } from "@/lib/catalog";
import { track } from "@/lib/analytics";
import { useBag } from "./BagProvider";
import { Icon } from "./Sheet";
import { ProductArt } from "./ProductBits";

export function BagPage() {
  const bag = useBag();
  const params = useSearchParams();
  const status = params.get("status");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "success") {
      track("purchase_completed", { session: params.get("session") });
      bag.clear();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  if (status === "success") {
    return (
      <div className="narrow section">
        <p className="kicker">Thank you</p>
        <h1>Unkle&apos;s on the way.</h1>
        <p>Your order is confirmed. Your payment receipt comes from Stripe by email.</p>
        <Link href="/house" className="btn">Back to the house</Link>
      </div>
    );
  }

  return (
    <div className="wrap section bag-page">
      <p className="kicker">Your bag</p>
      <h1>Bring Unkle home.</h1>
      {status === "cancelled" && <p className="notice">Checkout was cancelled. Your bag is saved.</p>}
      {bag.lines.length === 0 ? (
        <>
          <p className="muted">Your bag is empty.</p>
          <Link href="/market" className="btn">Visit the Market</Link>
        </>
      ) : (
        <div className="bag-layout">
          <ul className="bag-page-lines">
            {bag.lines.map((l) => {
              const p = getProduct(l.slug)!;
              return (
                <li key={l.slug}>
                  <ProductArt product={p} size="sm" />
                  <div>
                    <Link href={`/products/${p.slug}`} className="bag-name">{p.name}</Link>
                    <div className="muted">{formatPrice(p.priceCents)} each</div>
                    <button className="text-link link-btn" onClick={() => bag.remove(l.slug)}>Remove</button>
                  </div>
                  <div className="qty">
                    <button onClick={() => bag.setQty(l.slug, l.qty - 1)} aria-label={`One fewer ${p.name}`}><Icon name="minus" size={16} /></button>
                    <span aria-label={`Quantity ${l.qty}`}>{l.qty}</span>
                    <button onClick={() => bag.setQty(l.slug, l.qty + 1)} aria-label={`One more ${p.name}`}><Icon name="plus" size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="summary" aria-label="Order summary">
            <div className="bag-total"><span>Subtotal</span><span>{formatPrice(bag.subtotalCents)}</span></div>
            <p className="muted small">Shipping and tax are calculated at checkout. Payments are handled securely by Stripe.</p>
            {error && <p className="notice error" role="alert">{error}</p>}
            <button
              className="btn full"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setError(null);
                track("checkout_started", { items: bag.count, value: bag.subtotalCents / 100 });
                try {
                  const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: bag.lines }) });
                  const json = await res.json();
                  if (!res.ok || !json.url) throw new Error(json.error || "Checkout isn't available right now.");
                  window.location.href = json.url;
                } catch (e) {
                  setError((e as Error).message);
                  setBusy(false);
                }
              }}
            >
              {busy ? "Opening checkout" : "Check out"}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
