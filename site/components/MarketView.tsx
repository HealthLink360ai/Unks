import Link from "next/link";
import { COLLECTIONS, formatPrice, visibleProducts } from "@/lib/catalog";
import { AvailabilityBadge, ProductArt } from "./ProductBits";
import { View3DButton } from "./Product3D";

export function MarketView({ collection }: { collection?: string }) {
  const col = COLLECTIONS[0];
  const products = visibleProducts().filter((p) => !collection || p.collection === collection);
  const singles = products.filter((p) => p.family !== "bundle");
  const bundles = products.filter((p) => p.family === "bundle");
  return (
    <>
      <section className="market-hero">
        <div className="wrap">
          <p className="kicker">The Market · {col.season}</p>
          <h1>{collection ? col.name : "Bring Unkle Home."}</h1>
          <p className="lead">{col.lead}</p>
          <nav aria-label="Collections" className="chips">
            <Link href="/market" aria-current={!collection ? "page" : undefined}>All</Link>
            {COLLECTIONS.filter((c) => c.active).map((c) => (
              <Link key={c.slug} href={`/market/${c.slug}`} aria-current={collection === c.slug ? "page" : undefined}>
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>
      <section className="wrap market-grid" aria-label="Products">
        {singles.map((p, i) => (
          <article key={p.slug} className={`tile ${i === 0 ? "tile-feature" : ""}`}>
            <Link href={`/products/${p.slug}`} className="tile-link">
              <ProductArt product={p} size={i === 0 ? "lg" : "md"} />
              <div className="tile-body">
                <h2 className="tile-name">{p.name}</h2>
                <p className="muted">{p.short}</p>
                <div className="price-row">
                  <span className="price">{formatPrice(p.priceCents)}</span>
                  <AvailabilityBadge product={p} />
                </div>
              </div>
            </Link>
            <View3DButton slug={p.slug} />
          </article>
        ))}
      </section>
      {bundles.length > 0 && (
        <section className="wrap bundles" aria-labelledby="bundles-title">
          <hr className="rule" />
          <p className="kicker">Gathered together</p>
          <h2 id="bundles-title">The Morning Ritual, as a gift</h2>
          <div className="bundle-row">
            {bundles.map((p) => (
              <article key={p.slug} className="tile bundle">
                <Link href={`/products/${p.slug}`} className="tile-link">
                  <ProductArt product={p} size="sm" />
                  <div className="tile-body">
                    <h3 className="tile-name">{p.name}</h3>
                    <p className="muted">{p.short}</p>
                    <div className="price-row">
                      <span className="price">{formatPrice(p.priceCents)}</span>
                      <AvailabilityBadge product={p} />
                    </div>
                  </div>
                </Link>
                <View3DButton slug={p.slug} />
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="wrap market-note">
        <p className="muted small">
          Prices are provisional until final supplier costs are confirmed. Product details marked &ldquo;to be confirmed&rdquo; will be completed before launch.
        </p>
        <p>
          Prefer to wander? <Link className="text-link" href="/house/eat">See the Morning Ritual in Unkle&apos;s kitchen</Link>.
        </p>
      </section>
    </>
  );
}
