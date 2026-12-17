import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="page">
      <section className="narrow section">
        <p className="kicker">Wrong door</p>
        <h1>This room isn&apos;t open yet.</h1>
        <p>Let&apos;s get you back somewhere warm.</p>
        <p><Link href="/house" className="btn">The Welcome Hall</Link> <Link href="/market" className="btn secondary">The Market</Link></p>
      </section>
    </main>
  );
}
