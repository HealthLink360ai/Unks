import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { ProductDetail } from "@/components/ProductDetail";
import { getProduct, visibleProducts } from "@/lib/catalog";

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
  return (
    <main id="main" className="page">
      <ProductDetail product={p} />
      <Footer />
    </main>
  );
}
