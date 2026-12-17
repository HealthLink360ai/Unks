import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { SearchView } from "@/components/SearchView";

export const metadata: Metadata = { title: "Search" };

export default function Search() {
  return (
    <main id="main" className="page">
      <Suspense>
        <SearchView />
      </Suspense>
      <Footer />
    </main>
  );
}
