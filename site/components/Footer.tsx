import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap-wide footer-grid">
        <div>
          <Link href="/" aria-label="UNK'S home page" className="footer-logo"><Logo tone="ivory" height={84} /></Link>
          <p className="footer-pillars">Eat. Play. Heal.</p>
          <p className="muted-ivory">A Baltimore lifestyle house by The Rich Unkle.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li className="foot-head">The house</li>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/house">The Welcome Hall</Link></li>
            <li><Link href="/house/eat">The Kitchen</Link></li>
            <li><Link href="/house/play">The Social Club</Link></li>
            <li><Link href="/house/heal">The Retreat</Link></li>
            <li><Link href="/house/building">Building UNK&apos;S</Link></li>
          </ul>
          <ul>
            <li className="foot-head">Take home</li>
            <li><Link href="/market">The Market</Link></li>
            <li><Link href="/products/complete-morning-ritual">The gift set</Link></li>
            <li><Link href="/bag">Your bag</Link></li>
            <li><Link href="/account">Your account</Link></li>
          </ul>
          <ul>
            <li className="foot-head">Join us</li>
            <li><Link href="/guest-list">The Guest List</Link></li>
            <li><Link href="/events">Events</Link></li>
            <li><Link href="/catering">Catering and private dining</Link></li>
          </ul>
        </nav>
      </div>
      <div className="wrap-wide footer-base">
        <span>© {new Date().getFullYear()} UNK&apos;S by The Rich Unkle, Baltimore, Maryland</span>
        <Link href="/privacy">Privacy</Link>
      </div>
    </footer>
  );
}
