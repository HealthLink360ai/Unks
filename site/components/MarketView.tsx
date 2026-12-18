import Link from "next/link";
import { COLLECTIONS, formatPrice, visibleProducts } from "@/lib/catalog";
import { asset } from "@/lib/assets";
import { AvailabilityBadge, ProductArt } from "./ProductBits";
import { View3DButton } from "./Product3D";

export function MarketView({ collection }: { collection?: string }) {
  const col = COLLECTIONS[0];
  const products = visibleProducts().filter((p) => !collection || p.collection === collection);
  const singles = products.filter((p) => p.family !== "bundle");
  const bundles = products.filter((p) => p.family === "bundle");
  return (
    <>
      <section className="wrap market-hero">
        <div className="market-hero-words">
          <p className="kicker">Bring Unkle home.</p>
          <h1 className="display-xl">{collection ? col.name : "The Market"}</h1>
          <p className="lead">{col.lead}</p>
        </div>
        <Link href="/house/eat" className="market-hero-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/rooms/eat-composite.webp")} alt="" width={1600} height={900} />
          <span className="tag-prov">Provisional illustration</span>
          <span className="market-hero-caption">
            <span className="kicker on-dark">A first look · {col.season}</span>
            <span className="market-hero-title">{col.name}</span>
            <span className="market-hero-link">See the Morning Ritual in Unkle&apos;s kitchen</span>
          </span>
        </Link>
      </section>
      <nav aria-label="Collections" className="wrap collections">
        <span className="kicker">Collections</span>
        <Link href="/market" aria-current={!collection ? "page" : undefined}>All</Link>
        {COLLECTIONS.filter((c) => c.active).map((c) => (
          <Link key={c.slug} href={`/market/${c.slug}`} aria-current={collection === c.slug ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>
      <section className="wrap market-section" aria-labelledby="products-title">
        <p className="kicker" id="products-title">Products</p>
        <div className="tile-grid">
          {singles.map((p) => (
            <article key={p.slug} className="tile">
              <div className="tile-ph">
                <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true">
                  <ProductArt product={p} />
                </Link>
                <View3DButton slug={p.slug} />
              </div>
              <div className="tile-row">
                <h2 className="tile-name">
                  <Link href={`/products/${p.slug}`}>{p.name}</Link>
                </h2>
                <span className="tile-price">{formatPrice(p.priceCents)}</span>
              </div>
              <AvailabilityBadge product={p} />
            </article>
          ))}
        </div>
      </section>
      {bundles.length > 0 && (
        <section className="wrap market-section" aria-labelledby="bundles-title">
          <div className="section-head">
            <p className="kicker">Gathered together</p>
            <h2 id="bundles-title" className="section-italic">The Morning Ritual, as a gift</h2>
          </div>
          <div className="tile-grid two">
            {bundles.map((p) => (
              <article key={p.slug} className="tile">
                <div className="tile-ph wide">
                  <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true">
                    <ProductArt product={p} />
                  </Link>
                  <View3DButton slug={p.slug} />
                </div>
                <div className="tile-row">
                  <h3 className="tile-name">
                    <Link href={`/products/${p.slug}`}>{p.name}</Link>
                  </h3>
                  <span className="tile-price">{formatPrice(p.priceCents)}</span>
                </div>
                <p className="micro">{p.short}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="wrap market-note">
        <p className="micro">
          Prices are provisional until final supplier costs are confirmed. Details marked &ldquo;to be confirmed&rdquo; will be completed before launch.
        </p>
      </section>
    </>
  );
}
