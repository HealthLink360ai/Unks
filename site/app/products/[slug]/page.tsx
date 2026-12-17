import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { AvailabilityBadge, BuyBox, ProductArt } from "@/components/ProductBits";
import { ProductViewTracker } from "@/components/Trackers";
import { formatPrice, getProduct, isPurchasable, visibleProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return visibleProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return { title: p.name, description: p.short, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title: p.name, description: p.short } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p || p.availability === "draft") notFound();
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
    <main id="main" className="page">
      <ProductViewTracker slug={p.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap pdp">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href="/market">The Market</Link> <span aria-hidden>/</span> <Link href="/market/morning-ritual">The Morning Ritual</Link>
        </nav>
        <div className="pdp-grid">
          <div className="pdp-media">
            <ProductArt product={p} size="lg" />
            <p className="muted small">Packaging illustration. Product photography to come.</p>
          </div>
          <div className="pdp-info">
            <p className="kicker">The Morning Ritual</p>
            <h1>{p.name}</h1>
            <div className="price-row">
              <span className="price">{formatPrice(p.priceCents)}</span>
              <AvailabilityBadge product={p} />
            </div>
            <p className="lead">{p.short}</p>
            <BuyBox product={p} source="product-page" />
            <dl className="specs">
              {p.specs.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd className={s.value === "To be confirmed" ? "muted" : undefined}>{s.value}</dd>
                </div>
              ))}
              <div>
                <dt>Shipping</dt>
                <dd className="muted">Ships within the United States. Rates shown at checkout.</dd>
              </div>
            </dl>
          </div>
        </div>
        <section className="pdp-story narrow">
          <p className="kicker">The story</p>
          {p.story.map((s, i) => (
            <p key={i} className={i === 0 ? "story-first" : undefined}>{s}</p>
          ))}
        </section>
        {p.related.length > 0 && (
          <section aria-labelledby="related-title" className="related-section">
            <hr className="rule" />
            <h2 id="related-title">Pairs well with</h2>
            <div className="bundle-row">
              {p.related.map((s) => {
                const r = getProduct(s)!;
                return (
                  <article key={s} className="tile bundle">
                    <Link href={`/products/${s}`} className="tile-link">
                      <ProductArt product={r} size="sm" />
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
      <Footer />
    </main>
  );
}
