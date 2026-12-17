"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  AVAILABILITY_LABEL,
  availabilityOf,
  formatPrice,
  getProduct,
  isPurchasable,
  type Product,
} from "@/lib/catalog";
import { track } from "@/lib/analytics";
import { useBag } from "./BagProvider";
import { GuestListForm } from "./Forms";
import { ProductMedia } from "./Product3D";

const COL = { green: "#1B3A2D", burgundy: "#6B1F2A", gold: "#A8874A", goldLight: "#CDB27A", ivory: "#F5F0E8", walnut: "#5A3E2B" };

function TinShape({ x, body }: { x: number; body: string }) {
  return (
    <g>
      <rect x={x} y="70" width="120" height="170" rx="4" fill={body} />
      <rect x={x - 4} y="56" width="128" height="22" rx="3" fill={COL.gold} />
      <rect x={x + 14} y="100" width="92" height="110" fill="none" stroke={COL.goldLight} strokeWidth="1.2" />
      <text x={x + 60} y="160" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="30" fill={COL.goldLight}>
        Unk&apos;s
      </text>
    </g>
  );
}

function ApronShape({ x }: { x: number }) {
  return (
    <g>
      <path d={`M${x + 30} 40 q30 -30 60 0`} fill="none" stroke={COL.green} strokeWidth="6" />
      <path d={`M${x + 20} 40 h80 l18 70 l-10 150 h-96 l-10 -150 z`} fill={COL.green} />
      <rect x={x + 38} y="140" width="44" height="40" fill="none" stroke={COL.goldLight} strokeWidth="1.2" />
      <text x={x + 60} y="110" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontSize="20" fill={COL.goldLight}>
        Unk&apos;s
      </text>
    </g>
  );
}

/** Provisional packaging illustration, following the brief's packaging direction. */
export function ProductArt({ product, size = "md" }: { product: Product; size?: "sm" | "md" | "lg" }) {
  const parts =
    product.family === "bundle" ? (product.components ?? []).map((c) => getProduct(c.slug)!.family) : [product.family];
  const width = parts.length * 150 + 30;
  return (
    <div className={`product-art art-${size} fam-${product.family}`}>
      <svg viewBox={`0 0 ${width} 280`} role="img" aria-label={`${product.name}, illustration`}>
        <ellipse cx={width / 2} cy="248" rx={width / 2 - 20} ry="10" fill="#000" opacity="0.08" />
        {parts.map((f, i) =>
          f === "apron" ? (
            <ApronShape key={i} x={30 + i * 150} />
          ) : (
            <TinShape key={i} x={30 + i * 150} body={f === "tea" ? COL.burgundy : COL.green} />
          ),
        )}
      </svg>
    </div>
  );
}

export function AvailabilityBadge({ product }: { product: Product }) {
  const a = availabilityOf(product);
  return <span className={`badge avail-${a}`}>{AVAILABILITY_LABEL[a]}</span>;
}

export function BuyBox({ product, source }: { product: Product; source: string }) {
  const bag = useBag();
  if (isPurchasable(product)) {
    return (
      <button
        className="btn full"
        onClick={() => {
          bag.add(product.slug, 1, source);
          bag.setOpen(true);
        }}
      >
        Add to bag · {formatPrice(product.priceCents)}
      </button>
    );
  }
  const a = availabilityOf(product);
  if (a === "sold_out" || a === "discontinued") return <p className="notice">This item is not available right now.</p>;
  return (
    <div>
      <p className="muted small">Not available to order yet. Join the waitlist and we&apos;ll write when it is.</p>
      <GuestListForm compact interest="products" source={`waitlist-${product.slug}`} waitlistProduct={product.slug} />
    </div>
  );
}

export function ProductQuick({ product, source }: { product: Product; source: string }) {
  useEffect(() => {
    track("product_viewed", { product: product.slug, source });
  }, [product.slug, source]);
  return (
    <div className="panel product-quick">
      <ProductMedia product={product} compact />
      <p className="kicker">The Morning Ritual</p>
      <h2>{product.name}</h2>
      <div className="price-row">
        <span className="price">{formatPrice(product.priceCents)}</span>
        <AvailabilityBadge product={product} />
      </div>
      <p>{product.short}</p>
      <BuyBox product={product} source={source} />
      <p>
        <Link className="text-link" href={`/products/${product.slug}`}>
          View full details
        </Link>
      </p>
      {product.related.length > 0 && (
        <div className="related">
          <p className="kicker">Pairs well with</p>
          <ul>
            {product.related.map((s) => {
              const r = getProduct(s)!;
              return (
                <li key={s}>
                  <Link href={`/products/${s}`}>{r.name}</Link> <span className="muted">{formatPrice(r.priceCents)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
