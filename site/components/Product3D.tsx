"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getProduct, type Product } from "@/lib/catalog";
import type { Part, Viewer } from "@/lib/product3d";
import { track } from "@/lib/analytics";
import { asset } from "@/lib/assets";
import { ProductArt } from "./ProductBits";
import { Icon, Sheet } from "./Sheet";

export function partsFor(p: Product): Part[] {
  const fam = (f: Product["family"]): Part => (f === "tea" ? "tea" : f === "apron" ? "apron" : "coffee");
  if (p.family === "bundle") return (p.components ?? []).map((c) => fam(getProduct(c.slug)!.family));
  return [fam(p.family)];
}

/** Interactive 3D view. Three.js is only downloaded when this mounts. */
export function Product3D({ product, compact = false }: { product: Product; compact?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    import("@/lib/product3d")
      .then(({ mountViewer }) => mountViewer(host.current!, partsFor(product), { logoSrc: asset("/brand/unks-logo-gold.png"), label: `${product.name}, 3D view. Drag or use the arrow keys to turn it.` }))
      .then((v) => {
        if (cancelled) return v.dispose();
        viewer.current = v;
        setState("ready");
        track("product_viewed", { product: product.slug, source: "3d" });
      })
      .catch(() => !cancelled && setState("failed"));
    return () => {
      cancelled = true;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [product]);

  if (state === "failed") return <ProductArt product={product} size={compact ? "md" : "lg"} />;

  return (
    <div className={`viewer3d ${compact ? "compact" : ""} fam-${product.family}`}>
      <div
        ref={host}
        className="viewer3d-stage"
        tabIndex={0}
        aria-label={`${product.name} in 3D. Use the left and right arrow keys to turn it.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") { e.preventDefault(); viewer.current?.turn(-0.35); }
          if (e.key === "ArrowRight") { e.preventDefault(); viewer.current?.turn(0.35); }
        }}
      />
      {state === "loading" && <div className="viewer3d-loading" aria-live="polite">Preparing the 3D view</div>}
      <div className="viewer3d-bar">
        <span className="viewer3d-hint">Drag to turn</span>
        <div>
          <button type="button" onClick={() => viewer.current?.turn(-0.5)} aria-label="Turn left">
            <Icon name="arrow" size={16} />
          </button>
          <button type="button" onClick={() => viewer.current?.turn(0.5)} aria-label="Turn right" className="flip">
            <Icon name="arrow" size={16} />
          </button>
          <button type="button" onClick={() => viewer.current?.reset()} className="viewer3d-reset">
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

/** Product imagery with a 3D / illustration switch. */
export function ProductMedia({ product, initial = "art", compact = false }: { product: Product; initial?: "3d" | "art"; compact?: boolean }) {
  const [mode, setMode] = useState<"3d" | "art">(initial);
  return (
    <div className="product-media">
      <div className="media-tabs" role="group" aria-label="How to view this product">
        <button type="button" aria-pressed={mode === "art"} onClick={() => setMode("art")}>Picture</button>
        <button type="button" aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>Turn it in 3D</button>
      </div>
      {mode === "3d" ? <Product3D product={product} compact={compact} /> : <ProductArt product={product} size={compact ? "md" : "lg"} />}
    </div>
  );
}

/** "View in 3D" button for Market tiles. */
export function View3DButton({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const p = getProduct(slug)!;
  return (
    <>
      <button type="button" className="view3d-btn" onClick={() => setOpen(true)}>
        View in 3D<span className="sr-only">: {p.name}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} label={`${p.name} in 3D`} side="center">
        {open && (
          <div className="view3d-sheet">
            <p className="kicker">The Morning Ritual</p>
            <h2>{p.name}</h2>
            <Product3D product={p} />
            <p>
              <Link className="text-link" href={`/products/${p.slug}`} onClick={() => setOpen(false)}>
                View full details
              </Link>
            </p>
          </div>
        )}
      </Sheet>
    </>
  );
}
