import { Suspense } from "react";
import type { Metadata } from "next";
import { Room, RoomIndex } from "@/components/Room";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "The Welcome Hall",
  description: "Step inside UNK'S. From the Welcome Hall, find the Kitchen, the Social Club, the Retreat and the Market.",
};

export default function WelcomeHall() {
  return (
    <main id="main" className="house-page">
      <Suspense>
        <Room slug="welcome" />
      </Suspense>
      <RoomIndex slug="welcome" />
      <Footer />
    </main>
  );
}
