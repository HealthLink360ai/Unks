"use client";

// Editorial layout: white space, large photographs, quiet motion (fade-in on scroll,
// slow zoom on hover, a swipeable product row). No hotspots on the photographs.

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { getScene, sceneHref, type Hotspot, type Scene } from "@/lib/scenes";
import { AVAILABILITY_LABEL, availabilityOf, COLLECTIONS, formatPrice, getProduct, isPurchasable, visibleProducts } from "@/lib/catalog";
import { getEvent } from "@/lib/events";
import { markMode, track } from "@/lib/analytics";
import { asset } from "@/lib/assets";
import { useBag } from "./BagProvider";
import { ProductArt, PRODUCT_PHOTO } from "./ProductBits";
import { GuestListForm } from "./Forms";
import { Icon, Sheet } from "./Sheet";
import { HotspotPanel } from "./Room";

/** Fades sections in as they scroll into view. Content stays visible if scripts or motion are off. */
export function useReveal(key?: string) {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    root.classList.add("reveal-on");
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.in)"));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
      else io.observe(el);
    });
    return () => io.disconnect();
  }, [key]);
}

/** Slight upward drift of a hero photograph while the page scrolls. */
function useHeroDrift() {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        if (ref.current) ref.current.style.transform = `translate3d(0, ${y * 0.12}px, 0) scale(1.04)`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return ref;
}

function photoProps(scene: Scene) {
  const p = scene.photo!;
  const small = asset(`${p.base}-${p.widths[0]}.webp`);
  const embedded = typeof window !== "undefined" && window.__UNKS_ASSETS;
  return {
    src: small,
    srcSet: embedded ? undefined : `${small} ${p.widths[0]}w, ${asset(`${p.base}-${p.widths[1]}.webp`)} ${p.widths[1]}w`,
    width: p.width,
    height: p.height,
  };
}

function Photo({ slug, alt, sizes = "100vw", eager, className, imgRef, focusY }: {
  slug: Scene["slug"]; alt: string; sizes?: string; eager?: boolean; className?: string;
  imgRef?: React.Ref<HTMLImageElement>; focusY?: number;
}) {
  const scene = getScene(slug)!;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      {...photoProps(scene)}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      style={{ objectPosition: `50% ${focusY ?? scene.photo!.focusY}%` }}
    />
  );
}

function Feature({ slug, linkLabel, extra }: { slug: Scene["slug"]; linkLabel: string; extra?: React.ReactNode }) {
  const s = getScene(slug)!;
  return (
    <section className="ed-feature wrap-wide" aria-labelledby={`f-${slug}`}>
      <Link href={s.path} className="ed-frame wide reveal" tabIndex={-1} aria-hidden>
        <Photo slug={slug} alt="" sizes="(max-width: 1500px) 100vw, 1440px" />
      </Link>
      <div className="ed-feature-text reveal">
        <div>
          <p className="kicker">{s.pillar ? `${s.pillar} ${s.name}` : s.name}</p>
          <h2 id={`f-${slug}`}>{s.tagline}</h2>
        </div>
        <div>
          <p>{s.description}</p>
          <p className="ed-links">
            <Link className="ed-link" href={s.path}>{linkLabel}</Link>
            {extra}
          </p>
        </div>
      </div>
    </section>
  );
}

function ProductRow({ source }: { source: string }) {
  const bag = useBag();
  const row = useRef<HTMLUListElement>(null);
  const products = visibleProducts();
  const collection = COLLECTIONS[0];
  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 24), behavior: "smooth" });
  };
  return (
    <section className="ed-products" aria-labelledby="row-title">
      <div className="wrap-wide ed-row-head reveal">
        <div>
          <p className="kicker">{collection.name} · {collection.season}</p>
          <h2 id="row-title">Bring Unkle Home.</h2>
        </div>
        <div className="ed-row-controls">
          <Link className="ed-link" href="/market">Shop the Market</Link>
          <button className="round-btn" onClick={() => step(-1)} aria-label="Previous products">
            <span aria-hidden>←</span>
          </button>
          <button className="round-btn" onClick={() => step(1)} aria-label="More products">
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
      <ul className="prow" ref={row}>
        {products.map((p) => (
          <li key={p.slug} className="pcard reveal">
            <Link href={`/products/${p.slug}`} className="pcard-link">
              <ProductArt product={p} />
              <span className="pcard-name">{p.name}</span>
              <span className="pcard-meta">
                {formatPrice(p.priceCents)}
                <span aria-hidden> · </span>
                {AVAILABILITY_LABEL[availabilityOf(p)]}
              </span>
            </Link>
            {isPurchasable(p) && (
              <div className="pcard-overlay">
                <button className="pcard-add" onClick={() => bag.add(p.slug, 1, source)}>
                  Add to bag<span className="sr-only">: {p.name}</span>
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeEditorial() {
  const drift = useHeroDrift();
  useReveal("home");
  useEffect(() => {
    markMode("explore");
    track("room_viewed", { room: "arrival" });
  }, []);
  const nye = getEvent("midnight-at-unkles")!;
  const arrival = getScene("arrival")!;
  return (
    <>
      <section className="ed-hero" aria-labelledby="hero-title">
        <div className="ed-hero-media">
          <Photo slug="arrival" alt="The UNK'S storefront at dusk" eager imgRef={drift} />
        </div>
        <div className="ed-hero-text">
          <p className="kicker">UNK&apos;S by The Rich Unkle</p>
          <h1 id="hero-title">{arrival.tagline}</h1>
          <p className="ed-links">
            <Link className="ed-link light" href="/house">Step inside</Link>
            <Link className="ed-link light" href="/market">Shop the Market</Link>
          </p>
        </div>
        <span className="art-note on-photo">Concept rendering</span>
      </section>

      <section className="ed-intro narrow reveal" aria-label="About UNK'S">
        <p className="kicker">Eat. Play. Heal.</p>
        <p className="ed-statement">A Baltimore lifestyle house by The Rich Unkle.</p>
      </section>

      <Feature
        slug="eat"
        linkLabel="Step into the Kitchen"
        extra={<Link className="ed-link" href="/market/morning-ritual">The Morning Ritual</Link>}
      />

      <ProductRow source="home-row" />

      <section className="ed-pair wrap-wide" aria-label="More of the house">
        {(["play", "heal"] as const).map((slug) => {
          const s = getScene(slug)!;
          return (
            <article key={slug} className="ed-tile reveal">
              <Link href={s.path} className="ed-frame tall" tabIndex={-1} aria-hidden>
                <Photo slug={slug} alt="" sizes="(max-width: 860px) 100vw, 50vw" focusY={50} />
              </Link>
              <p className="kicker">{s.pillar} {s.name}</p>
              <h2 className="h3like">{s.tagline}</h2>
              <Link className="ed-link" href={s.path}>Step inside<span className="sr-only"> {s.name}</span></Link>
            </article>
          );
        })}
      </section>

      <section className="ed-event reveal" aria-labelledby="nye-title">
        <div className="narrow">
          <p className="kicker">{nye.kicker}</p>
          <h2 id="nye-title">{nye.name}</h2>
          <p className="ed-date">{nye.dateLabel}</p>
          <p>{nye.summary}</p>
          <p className="ed-links center">
            <Link className="ed-link" href="/guest-list">Join the Guest List</Link>
            <Link className="ed-link" href="/events">Events</Link>
          </p>
        </div>
      </section>

      <section className="ed-split wrap-wide" aria-labelledby="build-title">
        <Link href="/house/building" className="ed-frame tall reveal" tabIndex={-1} aria-hidden>
          <Photo slug="building" alt="" sizes="(max-width: 860px) 100vw, 55vw" focusY={50} />
        </Link>
        <div className="ed-split-text reveal">
          <p className="kicker">{getScene("building")!.name}</p>
          <h2 id="build-title">{getScene("building")!.tagline}</h2>
          <p>{getScene("building")!.description}</p>
          <Link className="ed-link" href="/house/building">See the plans</Link>
        </div>
      </section>

      <section className="ed-signup narrow reveal" aria-labelledby="gl-title">
        <p className="kicker">The Guest List</p>
        <h2 id="gl-title">Be the first through the door.</h2>
        <GuestListForm compact interest="general" source="home-editorial" />
      </section>
    </>
  );
}

const ROOM_ORDER: Scene["slug"][] = ["welcome", "eat", "play", "heal", "building"];

function itemHref(scene: Scene, h: Hotspot) {
  if (h.kind === "product") return `/products/${h.target}`;
  if (h.kind === "room") return sceneHref(h.target);
  if (h.kind === "link") return h.target;
  return `${scene.path}?item=${h.id}`;
}

function ItemImage({ scene, h }: { scene: Scene; h: Hotspot }) {
  if (h.kind === "product" && getProduct(h.target)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset(PRODUCT_PHOTO[h.target] ?? PRODUCT_PHOTO["signature-coffee"])} alt="" loading="lazy" decoding="async" />;
  }
  if (h.kind === "room" && getScene(h.target)?.photo) {
    return <Photo slug={getScene(h.target)!.slug} alt="" sizes="(max-width: 860px) 50vw, 25vw" focusY={50} />;
  }
  if (h.kind === "link" && h.target === "/market") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset(PRODUCT_PHOTO["complete-morning-ritual"])} alt="" loading="lazy" decoding="async" />;
  }
  // A detail of this room's photograph, centred on the object.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...photoProps(scene)}
      sizes="(max-width: 860px) 50vw, 25vw"
      alt=""
      loading="lazy"
      decoding="async"
      className="detail-crop"
      style={{ objectPosition: `${h.x}% ${h.y}%`, transformOrigin: `${h.x}% ${h.y}%` }}
    />
  );
}

export function RoomEditorial({ slug }: { slug: Scene["slug"] }) {
  const scene = getScene(slug)!;
  const router = useRouter();
  const params = useSearchParams();
  const active = scene.hotspots.find((h) => h.id === params.get("item")) ?? null;
  useReveal(slug);

  useEffect(() => {
    markMode("explore");
    track("room_viewed", { room: slug });
    track("house_entered", { room: slug });
  }, [slug]);
  useEffect(() => {
    if (active) track("hotspot_opened", { room: slug, item: active.id, kind: active.kind });
  }, [active, slug]);

  const i = ROOM_ORDER.indexOf(slug);
  const next = getScene(ROOM_ORDER[(i + 1) % ROOM_ORDER.length])!;
  const prev = getScene(ROOM_ORDER[(i - 1 + ROOM_ORDER.length) % ROOM_ORDER.length])!;
  const title = slug === "welcome" ? "The Welcome Hall" : `${scene.pillar ? scene.pillar + " " : ""}${scene.name}`;

  return (
    <>
      <nav className="ed-rooms wrap-wide" aria-label="Rooms of the house">
        <ul>
          {ROOM_ORDER.map((r) => {
            const s = getScene(r)!;
            return (
              <li key={r}>
                <Link href={s.path} aria-current={r === slug ? "page" : undefined}>
                  {r === "welcome" ? "Welcome Hall" : s.name.replace(/^The /, "")}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <section className="ed-room-hero wrap-wide" aria-labelledby="room-title">
        <figure className="ed-frame wide">
          <Photo slug={slug} alt={scene.description} eager sizes="(max-width: 1500px) 100vw, 1440px" focusY={50} />
          <figcaption className="art-note">{scene.artLabel ?? "Concept rendering"}</figcaption>
        </figure>
        <div className="ed-room-title reveal">
          <p className="kicker">{title}</p>
          <h1 id="room-title">{scene.tagline}</h1>
          <p className="muted">{scene.description}</p>
        </div>
      </section>

      <section className="ed-items wrap-wide" aria-labelledby="items-title">
        <h2 id="items-title" className="kicker center">In this room</h2>
        <ul className="ed-grid">
          {scene.hotspots.map((h) => (
            <li key={h.id} className="reveal">
              <Link href={itemHref(scene, h)} scroll={h.kind !== "story" && h.kind !== "event"} className="ed-item">
                <span className="ed-item-img">
                  <ItemImage scene={scene} h={h} />
                </span>
                <span className="ed-item-label">{h.label}</span>
                {h.kind === "product" && getProduct(h.target) && (
                  <span className="pcard-meta">{formatPrice(getProduct(h.target)!.priceCents)}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <nav className="ed-next wrap-wide" aria-label="Continue through the house">
        {[prev, next].map((s, n) => (
          <Link key={s.slug} href={s.path} className="ed-next-card reveal">
            <span className="ed-frame wide">
              <Photo slug={s.slug} alt="" sizes="(max-width: 860px) 100vw, 50vw" focusY={50} />
            </span>
            <span className="kicker">{n === 0 ? "Previous room" : "Next room"}</span>
            <span className="ed-next-name">
              {s.slug === "welcome" ? "The Welcome Hall" : s.name} <Icon name="arrow" size={18} />
            </span>
          </Link>
        ))}
      </nav>

      <Sheet open={!!active} onClose={() => router.replace(scene.path, { scroll: false })} label={active?.label ?? "Details"} side="right">
        {active && <HotspotPanel hotspot={active} />}
      </Sheet>
    </>
  );
}

