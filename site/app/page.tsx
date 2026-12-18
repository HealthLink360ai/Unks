import { Suspense } from "react";
import { HomeEditorial } from "@/components/Editorial";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main id="main" className="page ed-page">
      <Suspense>
        <HomeEditorial />
      </Suspense>
      <Footer />
    </main>
  );
}
