import { Suspense } from "react";
import { ArrivalRoom } from "@/components/Arrival";
import { RoomIndex } from "@/components/Room";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main id="main" className="house-page">
      <Suspense>
        <ArrivalRoom />
      </Suspense>
      <RoomIndex slug="arrival" />
      <Footer />
    </main>
  );
}
