import { Suspense } from "react";
import type { Metadata } from "next";
import { RoomEditorial } from "@/components/Editorial";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "The Welcome Hall",
  description: "Step inside UNK'S. From the Welcome Hall, find the Kitchen, the Social Club, the Retreat and the Market.",
};

export default function WelcomeHall() {
  return (
    <main id="main" className="page ed-page">
      <Suspense>
        <RoomEditorial slug="welcome" />
      </Suspense>
      <Footer />
    </main>
  );
}
