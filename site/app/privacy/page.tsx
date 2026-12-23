import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Privacy", description: "What UNK'S collects, why, and how to have it removed." };

// Describes what the code in this repository does today. Update it when that changes,
// for example when accounts, checkout or email sending go live.
export default function Privacy() {
  return (
    <main id="main" className="page">
      <article className="narrow section prose">
        <h1>Your privacy at Unkle&apos;s</h1>
        <p className="lead">We keep what you give us, use it for what you gave it for, and don&apos;t sell it.</p>

        <h2>What you give us</h2>
        <p><strong>The Guest List and waitlists.</strong> Your name if you share it, your email, what you&apos;d like to hear about, any product you&apos;re waiting for, and when you agreed to receive letters.</p>
        <p><strong>Catering and private dining.</strong> Your contact details and what you tell us about your occasion, so we can reply with a proposal.</p>
        <p><strong>Private events.</strong> Your name, email, reply, guest&apos;s name and any dietary needs you choose to mention, so we can host you well. An RSVP does not add you to the Guest List unless you tick that box.</p>

        <h2>What stays on your device</h2>
        <p>Your shopping bag and your answer to the analytics question are kept in your own browser. Clearing your browser data removes them.</p>

        <h2>Counting visits</h2>
        <p>We only count visits if you say yes when asked. We don&apos;t run ads.</p>

        <h2>Who helps us run the house</h2>
        <p>The site is hosted by Vercel and the information above is stored with Supabase. Our emails are sent through Brevo, which holds your name, your email address and the messages we send you. When ordering opens, payments will be handled by Stripe, and we will never see your full card number.</p>
        <p>HealthLink360 is a separate company. UNK&apos;S does not collect health records or share your information with it.</p>

        <h2>Seeing, correcting or deleting your information</h2>
        <p>Send a note through our <Link className="text-link" href="/catering">inquiry form</Link>, choose &ldquo;Something else&rdquo; and write &ldquo;privacy request.&rdquo; You can leave the Guest List at any time with the unsubscribe link in our letters.</p>
      </article>
      <Footer />
    </main>
  );
}
