import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { InquiryForm } from "@/components/Forms";

export const metadata: Metadata = {
  title: "Catering and private dining",
  description: "Corporate catering, private dinners, culinary demonstrations and Chat & Chew experiences from UNK'S.",
};

export default function Catering() {
  return (
    <main id="main" className="page">
      <section className="market-hero">
        <div className="wrap">
          <p className="kicker">Eat. · Catering and private dining</p>
          <h1>Set the table for your guests.</h1>
          <p className="lead">
            Corporate catering, private dinners, culinary demonstrations, Chat &amp; Chew experiences, holiday gatherings and special occasions.
          </p>
        </div>
      </section>
      <section className="narrow section">
        <h2>Tell us about your occasion</h2>
        <p className="muted">Share what you know. We&apos;ll follow up to talk details and send a proposal.</p>
        <InquiryForm type="catering" />
      </section>
      <Footer />
    </main>
  );
}
