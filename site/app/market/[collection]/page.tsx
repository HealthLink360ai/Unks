import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketView } from "@/components/MarketView";
import { Footer } from "@/components/Footer";
import { COLLECTIONS } from "@/lib/catalog";

export function generateStaticParams() {
  return COLLECTIONS.filter((c) => c.active).map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ collection: string }> }): Promise<Metadata> {
  const { collection } = await params;
  const c = COLLECTIONS.find((x) => x.slug === collection);
  return c ? { title: c.name, description: c.lead } : {};
}

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = await params;
  if (!COLLECTIONS.some((c) => c.slug === collection && c.active)) notFound();
  return (
    <main id="main" className="page">
      <MarketView collection={collection} />
      <Footer />
    </main>
  );
}
