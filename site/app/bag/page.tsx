import type { Metadata } from "next";
import { Suspense } from "react";
import { BagPage } from "@/components/BagPage";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function Bag() {
  return (
    <main id="main" className="page">
      <Suspense>
        <BagPage />
      </Suspense>
      <Footer />
    </main>
  );
}
