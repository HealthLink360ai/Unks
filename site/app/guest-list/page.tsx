import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { GuestListForm } from "@/components/Forms";

export const metadata: Metadata = {
  title: "The Guest List",
  description: "An invitation into Unkle's world: early access, private invitations, recipes, founder letters and Building UNK'S updates.",
};

const PERKS = [
  "Early access to new collections",
  "Private invitations and event announcements",
  "Recipes and letters from Unkle",
  "Building UNK'S restoration updates",
];

export default async function GuestList({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest } = await searchParams;
  return (
    <main id="main" className="page">
      <section className="wrap section guest-list">
        <div>
          <p className="kicker">The Guest List</p>
          <h1>Your name is on the list.</h1>
          <p className="lead">Not a newsletter. An open door: the first word on everything happening at Unkle&apos;s.</p>
          <ul className="perks">
            {PERKS.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <p className="muted small">Founding Members: your membership benefits will appear in your account when sign-in opens.</p>
        </div>
        <div className="form-card">
          <GuestListForm source="guest-list-page" interest={interest} />
        </div>
      </section>
      <Footer />
    </main>
  );
}
