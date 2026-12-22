import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { ProductDetail } from "@/components/ProductDetail";
import { getProduct, visibleProducts } from "@/lib/catalog";

// Share images. Kept here because the shared map lives in a client component.
const PRODUCT_IMAGE: Record<string, string> = {
  "signature-coffee": "/products/prod-coffee.webp",
  "signature-hibiscus-tea": "/products/prod-tea.webp",
  "signature-apron": "/products/prod-apron.webp",
  "morning-ritual-duo": "/products/prod-duo.webp",
  "complete-morning-ritual": "/products/prod-complete.webp",
};

export function generateStaticParams() {
  return visibleProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return { title: p.name, description: p.short, alternates: { canonical: `/products/${p.slug}` }, openGraph: { title: p.name, description: p.short, images: [PRODUCT_IMAGE[p.slug]] } };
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
