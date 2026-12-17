import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Logo tone="ivory" height={34} />
          <p className="footer-pillars">Eat. Play. Heal.</p>
          <p className="muted-ivory">A Baltimore lifestyle house by The Rich Unkle.</p>
        </div>
        <nav aria-label="Footer">
          <ul>
            <li><Link href="/market">The Market</Link></li>
            <li><Link href="/house">Explore the house</Link></li>
            <li><Link href="/house/building">Building UNK&apos;S</Link></li>
            <li><Link href="/events">Events</Link></li>
          </ul>
          <ul>
            <li><Link href="/guest-list">The Guest List</Link></li>
            <li><Link href="/catering">Catering and private dining</Link></li>
            <li><Link href="/account">Your account</Link></li>
            <li><Link href="/search">Search</Link></li>
          </ul>
        </nav>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} UNK&apos;S by The Rich Unkle</span>
        <span>Bring Unkle Home.</span>
      </div>
    </footer>
  );
}
