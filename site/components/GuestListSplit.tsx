import { asset } from "@/lib/assets";
import { GuestListForm } from "./Forms";

// The Guest List page body: Welcome Hall art on one side, the invitation to join on the other.
export function GuestListSplit({ interest }: { interest?: string }) {
  return (
    <section className="gl-split">
      <div className="gl-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/rooms/welcome-composite.webp")} alt="" width={1600} height={900} />
        <span className="tag-prov">Provisional illustration</span>
        <p className="gl-quote">&ldquo;The food is the invitation. The community is the product. The healing is the outcome.&rdquo;</p>
      </div>
      <div className="gl-body">
        <p className="kicker">The Guest List</p>
        <h1>Your name is on the list.</h1>
        <p className="lead">Not a newsletter. An open door: the first word on everything happening at Unkle&apos;s.</p>
        <GuestListForm source="guest-list-page" interest={interest} />
        <p className="micro gl-members">Founding Members: your membership benefits will appear in your account when sign-in opens.</p>
      </div>
    </section>
  );
}
