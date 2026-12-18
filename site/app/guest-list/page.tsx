import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GuestListSplit } from "@/components/GuestListSplit";

export const metadata: Metadata = {
  title: "The Guest List",
  description: "An invitation into Unkle's world: early access, private invitations, recipes, founder letters and Building UNK'S updates.",
};

export default async function GuestList({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest } = await searchParams;
  return (
    <main id="main" className="page">
      <GuestListSplit interest={interest} />
      <Footer />
    </main>
  );
}
