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
import { asset } from "@/lib/assets";
import { useBag } from "./BagProvider";
import { GuestListForm } from "./Forms";
import { ProductMedia } from "./Product3D";

export const PRODUCT_PHOTO: Record<string, string> = {
  "signature-coffee": "/products/prod-coffee.webp",
  "signature-hibiscus-tea": "/products/prod-tea.webp",
  "signature-apron": "/products/prod-apron.webp",
  "morning-ritual-duo": "/products/prod-duo.webp",
  "complete-morning-ritual": "/products/prod-complete.webp",
};

/** Product image (packaging render from the redesign). */
export function ProductArt({ product, size = "md" }: { product: Product; size?: "sm" | "md" | "lg" }) {
  return (
    <div className={`product-art art-${size}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(PRODUCT_PHOTO[product.slug] ?? PRODUCT_PHOTO["signature-coffee"])} alt={`${product.name}, concept rendering`} width={1040} height={1300} loading="lazy" decoding="async" />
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
