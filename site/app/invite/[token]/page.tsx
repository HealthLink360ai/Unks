import type { Metadata } from "next";
import { InviteCard } from "@/components/InviteCard";
import { getEvent } from "@/lib/events";
import { findInvitation } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your invitation", robots: { index: false, follow: false } };

export default async function Invite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const event = getEvent("midnight-at-unkles")!;
  const invite = await findInvitation(token, event.slug);
  return <InviteCard event={event} token={token} valid={!!invite} guestName={invite?.guest_name} plusOneAllowed={invite?.plus_one_allowed ?? false} />;
}
