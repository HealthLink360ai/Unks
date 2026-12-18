"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { Icon, Sheet } from "./Sheet";
import { useBag } from "./BagProvider";
import { formatPrice, getProduct, isPurchasable, DEMO_COMMERCE } from "@/lib/catalog";
import { ProductArt } from "./ProductBits";
import { SCENES } from "@/lib/scenes";
import { markMode, track } from "@/lib/analytics";

const PILLARS = [
  { label: "Eat.", href: "/house/eat" },
  { label: "Play.", href: "/house/play" },
  { label: "Heal.", href: "/house/heal" },
];

export function SiteChrome() {
  const pathname = usePathname() || "/";
  const isHouse = pathname === "/" || pathname.startsWith("/house");
  const [mapOpen, setMapOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bag = useBag();

  useEffect(() => {
    document.body.classList.toggle("house", isHouse);
    if (!isHouse) markMode("direct");
  }, [isHouse]);

  useEffect(() => {
    setMenuOpen(false);
    setMapOpen(false);
  }, [pathname]);

  return (
    <>
      {DEMO_COMMERCE && (
        <div className="proto-banner">Prototype: prices are provisional and checkout runs in test mode.</div>
      )}
      <header className={`site-header ${isHouse ? "over-scene" : "solid"}`}>
        <div className="hdr-left">
          <button className="icon-btn hide-desktop" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <Link href="/house" className="hdr-logo" aria-label="UNK'S, go to the Welcome Hall">
            <Logo tone={isHouse ? "ivory" : "green"} height={44} />
          </Link>
          <nav aria-label="Pillars" className="hdr-pillars hide-mobile">
            {PILLARS.map((p) => (
              <Link key={p.href} href={p.href} aria-current={pathname === p.href ? "page" : undefined}>
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="hdr-right">
          <button
            className="hdr-text hide-mobile"
            onClick={() => {
              setMapOpen(true);
              track("map_opened");
            }}
          >
            Explore
          </button>
          <Link href="/market" className="hdr-shop hide-mobile" aria-current={pathname.startsWith("/market") ? "page" : undefined}>
            Shop
          </Link>
          <Link href="/search" className="icon-btn" aria-label="Search">
            <Icon name="search" />
          </Link>
          <Link href="/account" className="icon-btn hide-mobile" aria-label="Your account">
            <Icon name="user" />
          </Link>
          <button className="icon-btn bag-btn" onClick={() => bag.setOpen(true)} aria-label={`Shopping bag, ${bag.count} items`}>
            <Icon name="bag" />
            {bag.count > 0 && <span className="bag-count" aria-hidden>{bag.count}</span>}
          </button>
          <button className="icon-btn hide-mobile" onClick={() => setMenuOpen(true)} aria-label="More">
            <Icon name="menu" />
          </button>
        </div>
      </header>

      <nav className={`bottom-nav hide-desktop ${isHouse ? "dark" : ""}`} aria-label="Main">
        <button
          onClick={() => {
            setMapOpen(true);
            track("map_opened");
          }}
        >
          <Icon name="map" />
          <span>Explore</span>
        </button>
        {PILLARS.map((p) => (
          <Link key={p.href} href={p.href} aria-current={pathname === p.href ? "page" : undefined}>
            <span className="pillar-word">{p.label}</span>
          </Link>
        ))}
        <Link href="/market" className="bn-shop" aria-current={pathname.startsWith("/market") ? "page" : undefined}>
          <Icon name="bag" />
          <span>Shop</span>
        </Link>
      </nav>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} label="Menu" side="left" tone="green">
        <MenuContents />
      </Sheet>
      <Sheet open={mapOpen} onClose={() => setMapOpen(false)} label="Map of the house" side="center" tone="ivory">
        <HouseMap current={pathname} />
      </Sheet>
      <Sheet open={bag.open} onClose={() => bag.setOpen(false)} label="Your bag" side="right">
        <BagContents onNavigate={() => bag.setOpen(false)} />
      </Sheet>
    </>
  );
}

function MenuContents() {
  const groups = [
    {
      title: "The house",
      links: [
        ["The Welcome Hall", "/house"],
        ["Eat. The Kitchen", "/house/eat"],
        ["Play. The Social Club", "/house/play"],
        ["Heal. The Retreat", "/house/heal"],
        ["Building UNK'S", "/house/building"],
        ["Step outside", "/?street=1"],
      ],
    },
    {
      title: "Bring Unkle Home",
      links: [
        ["The Market", "/market"],
        ["The Morning Ritual", "/market/morning-ritual"],
        ["Search", "/search"],
        ["Your account", "/account"],
      ],
    },
    {
      title: "Join us",
      links: [
        ["The Guest List", "/guest-list"],
        ["Events", "/events"],
        ["Catering and private dining", "/catering"],
      ],
    },
  ];
  return (
    <nav aria-label="Full menu" className="menu">
      {groups.map((g) => (
        <div key={g.title} className="menu-group">
          <p className="kicker">{g.title}</p>
          <ul>
            {g.links.map(([label, href]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

// Provisional floor plan. Replace with the real building's plan when drawings arrive.
const PLAN: { slug: string; label: string; sub?: string; href: string; x: number; y: number; w: number; h: number }[] = [
  { slug: "heal", label: "Heal.", sub: "The Retreat", href: "/house/heal", x: 20, y: 20, w: 270, h: 140 },
  { slug: "building", label: "Building UNK'S", sub: "Restoration studio", href: "/house/building", x: 310, y: 20, w: 270, h: 140 },
  { slug: "eat", label: "Eat.", sub: "Kitchen", href: "/house/eat", x: 20, y: 180, w: 170, h: 130 },
  { slug: "market", label: "The Market", href: "/market", x: 20, y: 330, w: 170, h: 80 },
  { slug: "welcome", label: "Welcome Hall", href: "/house", x: 210, y: 180, w: 180, h: 230 },
  { slug: "play", label: "Play.", sub: "Social club", href: "/house/play", x: 410, y: 180, w: 170, h: 230 },
];

function HouseMap({ current }: { current: string }) {
  const router = useRouter();
  const currentSlug =
    current === "/" ? "arrival" : current.startsWith("/market") ? "market" : SCENES.find((s) => s.path === current)?.slug ?? "";
  return (
    <div className="map">
      <div className="map-head">
        <p className="kicker">Explore the house</p>
        <h2>Where would you like to go?</h2>
      </div>
      <svg viewBox="0 0 600 470" className="map-svg" role="group" aria-label="Floor plan, provisional layout">
        <rect x="10" y="10" width="580" height="410" fill="var(--ivory-50)" stroke="var(--walnut-900)" strokeWidth="8" />
        {PLAN.map((r) => {
          const here = r.slug === currentSlug;
          return (
            <a
              key={r.slug}
              href={r.href}
              onClick={(e) => {
                e.preventDefault();
                router.push(r.href);
              }}
              aria-label={`${r.label}${here ? ", you are here" : ""}`}
              className={`map-room ${here ? "here" : ""}`}
            >
              <rect x={r.x} y={r.y} width={r.w} height={r.h} />
              <text x={r.x + r.w / 2} y={r.y + r.h / 2 + (here ? -14 : r.sub ? -2 : 6)} textAnchor="middle">
                {r.label}
              </text>
              {r.sub && !here && (
                <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 20} textAnchor="middle" className="map-sub">
                  {r.sub}
                </text>
              )}
              {here && (
                <>
                  <circle cx={r.x + r.w / 2} cy={r.y + r.h / 2 + 14} r="11" className="map-medal" />
                  <circle cx={r.x + r.w / 2} cy={r.y + r.h / 2 + 14} r="5" className="map-medal-dot" />
                  <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 46} textAnchor="middle" className="map-here">
                    You are here
                  </text>
                </>
              )}
            </a>
          );
        })}
        <a
          href="/?street=1"
          onClick={(e) => {
            e.preventDefault();
            router.push("/?street=1");
          }}
          className={`map-room door ${currentSlug === "arrival" ? "here" : ""}`}
          aria-label={`The front door${currentSlug === "arrival" ? ", you are here" : ""}`}
        >
          <rect x="270" y="404" width="60" height="16" />
        </a>
        <text x="300" y="452" textAnchor="middle" className="map-street">
          The street
        </text>
      </svg>
      <p className="map-note">Provisional layout. The plan will follow the real building as restoration drawings arrive.</p>
      <ul className="map-list">
        <li><Link href="/?street=1">The Arrival</Link></li>
        {PLAN.map((r) => (
          <li key={r.slug}>
            <Link href={r.href} aria-current={r.slug === currentSlug ? "page" : undefined}>
              {r.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BagContents({ onNavigate }: { onNavigate: () => void }) {
  const bag = useBag();
  if (bag.lines.length === 0) {
    return (
      <div className="bag">
        <p className="kicker">Your bag</p>
        <h2>Nothing here yet.</h2>
        <p className="muted">The Morning Ritual is waiting in the Market.</p>
        <Link href="/market" className="btn" onClick={onNavigate}>
          Visit the Market
        </Link>
      </div>
    );
  }
  return (
    <div className="bag">
      <p className="kicker">Your bag</p>
      <h2>Bring Unkle home.</h2>
      <ul className="bag-lines">
        {bag.lines.map((l) => {
          const p = getProduct(l.slug)!;
          return (
            <li key={l.slug}>
              <ProductArt product={p} size="sm" />
              <div className="bag-line-body">
                <Link href={`/products/${p.slug}`} onClick={onNavigate} className="bag-name">
                  {p.name}
                </Link>
                <div className="bag-price">{formatPrice(p.priceCents)}</div>
                {!isPurchasable(p) && <div className="notice error">No longer available</div>}
                <div className="bag-line-actions">
              <div className="qty">
                <button onClick={() => bag.setQty(l.slug, l.qty - 1)} aria-label={`One fewer ${p.name}`}>
                  <Icon name="minus" size={16} />
                </button>
                <span aria-label={`Quantity ${l.qty}`}>{l.qty}</span>
                <button onClick={() => bag.setQty(l.slug, l.qty + 1)} aria-label={`One more ${p.name}`}>
                  <Icon name="plus" size={16} />
                </button>
              </div>
                  <button className="link-btn text-link" onClick={() => bag.remove(l.slug)}>
                    Remove<span className="sr-only"> {p.name}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="bag-foot">
        <div className="bag-total">
          <span className="kicker">Subtotal</span>
          <span>{formatPrice(bag.subtotalCents)}</span>
        </div>
        <p className="muted small">Shipping and tax are calculated at checkout.</p>
        <Link href="/bag" className="btn full" onClick={onNavigate}>
          Review and check out
        </Link>
      </div>
    </div>
  );
}
