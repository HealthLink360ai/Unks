import Link from "next/link";
import { COLLECTIONS, formatPrice, visibleProducts, type Product } from "@/lib/catalog";
import { asset } from "@/lib/assets";
import { AvailabilityBadge, ProductArt } from "./ProductBits";
import { View3DButton } from "./Product3D";

function Tile({ product: p, big }: { product: Product; big?: boolean }) {
  return (
    <li className={`tile ${big ? "big" : ""}`}>
      <div className="tile-ph">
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
      <p className="tile-short">{p.short}</p>
      <AvailabilityBadge product={p} />
    </li>
  );
}

export function MarketView({ collection }: { collection?: string }) {
  const col = COLLECTIONS[0];
  const open = COLLECTIONS.filter((c) => c.active);
  const products = visibleProducts().filter((p) => !collection || p.collection === collection);
  const singles = products.filter((p) => p.family !== "bundle");
  const bundles = products.filter((p) => p.family === "bundle");
  return (
    <>
      <section className="ritual-hero market-top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/products/ritual-wide.webp")} width={1920} height={1080} fetchPriority="high"
          alt="The Morning Ritual on a marble counter: coffee and hibiscus tea tins, a cup of each, and the green apron on a brass hook" />
        <div className="ritual-words">
          <h1>{collection ? col.name : "The Market"}</h1>
          <p>{col.lead}</p>
        </div>
      </section>
      {open.length > 1 && (
        <nav aria-label="Collections" className="wrap-wide collections">
          <Link href="/market" aria-current={!collection ? "page" : undefined}>All</Link>
          {open.map((c) => (
            <Link key={c.slug} href={`/market/${c.slug}`} aria-current={collection === c.slug ? "page" : undefined}>
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      <section className="wrap-wide market-section" aria-labelledby="products-title">
        <h2 id="products-title">{collection ? "The collection" : `${col.name}, ${col.season}`}</h2>
        <ul className="tile-grid">
          {singles.map((p) => <Tile key={p.slug} product={p} />)}
        </ul>
      </section>
      {bundles.length > 0 && (
        <section className="wrap-wide market-section" aria-labelledby="bundles-title">
          <h2 id="bundles-title">Ready to give</h2>
          <ul className="tile-grid two">
            {bundles.map((p) => <Tile key={p.slug} product={p} big />)}
          </ul>
        </section>
      )}
      <section className="wrap-wide market-note">
        <p className="micro">
          Images are concept renderings of the packaging. Prices are provisional until final supplier costs are confirmed.
        </p>
      </section>
    </>
  );
}
