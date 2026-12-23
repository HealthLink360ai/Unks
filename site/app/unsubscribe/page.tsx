import type { Metadata } from "next";
import { Unsubscribe } from "@/components/Unsubscribe";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false }, referrer: "no-referrer" };

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string; s?: string }> }) {
  const { e, s } = await searchParams;
  return (
    <main id="main" className="page">
      <div className="narrow section">
        <Unsubscribe email={typeof e === "string" ? e : ""} sig={typeof s === "string" ? s : ""} />
      </div>
    </main>
  );
}
