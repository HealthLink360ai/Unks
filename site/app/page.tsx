import { Suspense } from "react";
import { HomeEditorial } from "@/components/Editorial";
import { Footer } from "@/components/Footer";

// Refresh hourly so past events leave the page by themselves.
export const revalidate = 3600;

export default function Home() {
  return (
    <main id="main" className="page ed-page">
      <Suspense>
        <HomeEditorial now={Date.now()} />
      </Suspense>
      <Footer />
    </main>
  );
}
