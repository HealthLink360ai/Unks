import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { GuestListForm } from "@/components/Forms";
import { ProductArt } from "@/components/ProductBits";
import { formatPrice, getProduct } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "The Morning Ritual · A first look",
  description: "A first look at the Morning Ritual, UNK'S inaugural collection. Join The Guest List for early access.",
};

const ITEMS = ["signature-coffee", "signature-hibiscus-tea", "signature-apron"];

// Landing page for the QR code in "A Little Something from Unkle".
export default function Preview() {
  return (
    <main id="main" className="page preview">
      <section className="preview-hero">
        <div className="narrow">
          <p className="kicker">A first look</p>
          <h1>The Morning Ritual</h1>
          <p className="lead">
            How we begin the day. Thank you for being here at the very start. This collection is yours first.
          </p>
        </div>
      </section>
      <section className="wrap preview-items" aria-label="The collection">
        {ITEMS.map((slug) => {
          const p = getProduct(slug)!;
          return (
            <article key={slug} className="preview-item">
              <ProductArt product={p} size="md" />
              <h2 className="tile-name">{p.name}</h2>
              <p className="muted">{p.short}</p>
              <p className="price">{formatPrice(p.priceCents)}</p>
              <Link className="text-link" href={`/products/${slug}`}>See details</Link>
            </article>
          );
        })}
      </section>
      <section className="narrow section" aria-labelledby="early-title">
        <p className="kicker">Early access</p>
        <h2 id="early-title">Be first when it opens.</h2>
        <p>Guests of Midnight at Unkle&apos;s get first word when the Morning Ritual is ready to order.</p>
        <GuestListForm source="nye-preview" interest="products" />
      </section>
      <Footer />
    </main>
  );
}
