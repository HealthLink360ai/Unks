import Link from "next/link";
import { formatPrice, getProduct, isPurchasable, type Product } from "@/lib/catalog";
import { AvailabilityBadge, BuyBox, ProductArt } from "./ProductBits";
import { ProductMedia } from "./Product3D";
import { ProductViewTracker } from "./Trackers";

// The product page body. Shared by the Next.js route and the single-file prototype.
const TBC = "To be confirmed";

/** ["Blend", "Roast", "Net weight"] becomes "Blend, roast and net weight". */
function sentence(words: string[]) {
  const w = words.map((x, i) => (i ? x.toLowerCase() : x));
  return w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} and ${w[w.length - 1]}`;
}

export function ProductDetail({ product: p }: { product: Product }) {
  const pending = p.specs.filter((s) => s.value === TBC).map((s) => s.label);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short,
    sku: p.sku,
    brand: { "@type": "Brand", name: "UNK'S" },
    ...(isPurchasable(p)
      ? { offers: { "@type": "Offer", priceCurrency: "USD", price: (p.priceCents / 100).toFixed(2), availability: "https://schema.org/InStock" } }
      : {}),
  };
  return (
    <>
      <ProductViewTracker slug={p.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap pdp">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/market">The Market</Link> <span aria-hidden>/</span> <Link href="/market/morning-ritual">The Morning Ritual</Link>
        </nav>
        <div className="pdp-grid">
          <div className="pdp-media">
            <ProductMedia product={p} />
            <p className="muted small">Concept renderings of the packaging. Product photography to come.</p>
          </div>
          <div className="pdp-info">
            <h1>{p.name}</h1>
            <div className="price-row">
              <span className="price">{formatPrice(p.priceCents)}</span>
              <AvailabilityBadge product={p} />
            </div>
            <p className="lead">{p.short}</p>
            <BuyBox product={p} source="product-page" />
            <dl className="specs">
              {p.specs.filter((s) => s.value !== TBC).map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
              <div>
                <dt>Shipping</dt>
                <dd>Ships within the United States. Rates shown at checkout.</dd>
              </div>
            </dl>
            {pending.length > 0 && (
              <p className="muted small">{sentence(pending)} will be posted here before orders open.</p>
            )}
          </div>
        </div>
        <section className="pdp-story narrow">
          {p.story.map((s, i) => (
            <p key={i} className={i === 0 ? "story-first" : undefined}>{s}</p>
          ))}
        </section>
        {p.related.length > 0 && (
          <section aria-labelledby="related-title" className="related-section">
            <h2 id="related-title">Pairs well with</h2>
            <div className="bundle-row">
              {p.related.map((s) => {
                const r = getProduct(s)!;
                return (
                  <article key={s} className="tile bundle">
                    <Link href={`/products/${s}`} className="tile-link">
                      <ProductArt product={r} />
                      <div className="tile-body">
                        <h3 className="tile-name">{r.name}</h3>
                        <span className="price">{formatPrice(r.priceCents)}</span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
