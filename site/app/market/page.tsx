import type { Metadata } from "next";
import { MarketView } from "@/components/MarketView";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "The Market",
  description: "Bring Unkle Home. Shop the Morning Ritual: UNK'S Signature Coffee, Signature Hibiscus Tea and the Signature Apron.",
};

export default function Market() {
  return (
    <main id="main" className="page">
      <MarketView />
      <Footer />
    </main>
  );
}
