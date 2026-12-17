import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Room, RoomIndex } from "@/components/Room";
import { Footer } from "@/components/Footer";
import { getScene, type Scene } from "@/lib/scenes";

const ROOMS = ["eat", "play", "heal", "building"] as const;

export function generateStaticParams() {
  return ROOMS.map((room) => ({ room }));
}

export async function generateMetadata({ params }: { params: Promise<{ room: string }> }): Promise<Metadata> {
  const { room } = await params;
  const s = getScene(room);
  if (!s) return {};
  return { title: `${s.pillar ? s.pillar + " " : ""}${s.name}`, description: s.description };
}

export default async function RoomPage({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  if (!(ROOMS as readonly string[]).includes(room)) notFound();
  const slug = room as Scene["slug"];
  return (
    <main id="main" className="house-page">
      <Suspense>
        <Room slug={slug} />
      </Suspense>
      <RoomIndex slug={slug} />
      <Footer />
    </main>
  );
}
