import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function Account() {
  return (
    <main id="main" className="page">
      <section className="narrow section">
        <p className="kicker">Your account</p>
        <h1>Sign-in opens soon.</h1>
        <p>
          Order history, one-tap reorders, your Guest List preferences and Founding Member benefits will live here once accounts open with the
          Market.
        </p>
        <Link href="/guest-list" className="btn">Join The Guest List</Link>
      </section>
      <Footer />
    </main>
  );
}
