"use client";

// Editorial layout: white space, large photographs, quiet motion. No hotspots on the photographs.

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getScene, sceneHref, type Hotspot, type Scene } from "@/lib/scenes";
import { AVAILABILITY_LABEL, availabilityOf, COLLECTIONS, formatPrice, getProduct, isPurchasable, visibleProducts } from "@/lib/catalog";
import { getEvent, upcomingEvents } from "@/lib/events";
import { getStory } from "@/lib/stories";
import { markMode, track } from "@/lib/analytics";
import { asset } from "@/lib/assets";
import { Entrance } from "./Entrance";
import { useBag } from "./BagProvider";
import { ProductArt, PRODUCT_PHOTO } from "./ProductBits";
import { GuestListForm } from "./Forms";
import { Sheet } from "./Sheet";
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

function ProductRow({ source }: { source: string }) {
  const bag = useBag();
  return (
    <ul className="prow">
      {visibleProducts().map((p) => (
        <li key={p.slug} className="pcard">
          <Link href={`/products/${p.slug}`} className="pcard-link">
            <ProductArt product={p} />
            <span className="pcard-name">{p.name}</span>
            <span className="pcard-meta">
              <span>{formatPrice(p.priceCents)}</span>
              <span>{AVAILABILITY_LABEL[availabilityOf(p)]}</span>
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
  );
}

/** Greets by the clock in Baltimore. Rendered after load, so the page itself stays cacheable. */
function Greeting() {
  const [hello, setHello] = useState("");
  useEffect(() => {
    const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/New_York" }).format(new Date()));
    setHello(h < 5 ? "Up late?" : h < 12 ? "Good morning." : h < 17 ? "Good afternoon." : "Good evening.");
  }, []);
  return <p className="hello-time">{hello || "\u00a0"}</p>;
}

export function HomeEditorial({ now }: { now?: number }) {
  useReveal("home");
  useEffect(() => {
    markMode("explore");
    track("room_viewed", { room: "arrival" });
  }, []);
  const event = upcomingEvents(now)[0];
  const eat = getScene("eat")!;
  const building = getScene("building")!;
  return (
    <>
      <Entrance />

      <section className="hello wrap-wide" aria-labelledby="hello-title">
        <div>
          <Greeting />
          <h2 id="hello-title">Have you eaten?</h2>
        </div>
        <div className="hello-body">
          <p className="hello-lead">Around here, that&apos;s how we say hello.</p>
          <p>
            UNK&apos;S is a Baltimore lifestyle house by The Rich Unkle, built on three things: a good meal, good company and time to
            exhale. Walk through the rooms, or take a piece of the house home.
          </p>
        </div>
      </section>

      <section className="room-lead" aria-labelledby="f-eat">
        <Link href={eat.path} className="ed-frame bleed" tabIndex={-1} aria-hidden>
          <Photo slug="eat" alt="" focusY={62} />
        </Link>
        <div className="room-lead-text wrap-wide">
          <h2 id="f-eat"><span className="pillar">Eat.</span> {eat.tagline}</h2>
          <div>
            <p>{eat.invitation}</p>
            <p className="ed-links">
              <Link className="ed-link" href={eat.path}>Step into the Kitchen</Link>
              <Link className="ed-link" href="/catering">Book private dining</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="ritual" aria-labelledby="row-title">
        <div className="ritual-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/products/ritual-wide.webp")} width={1920} height={1080} loading="lazy" decoding="async"
            alt="The Morning Ritual on a marble counter: coffee and hibiscus tea tins, a cup of each, and the green apron on a brass hook" />
          <div className="ritual-words">
            <h2 id="row-title">Bring Unkle Home.</h2>
            <p>{COLLECTIONS[0].lead}</p>
            <Link className="btn" href="/market">Shop the Morning Ritual</Link>
          </div>
        </div>
        <ProductRow source="home-row" />
      </section>

      <section className="stagger wrap-wide" aria-label="More of the house">
        {(["play", "heal"] as const).map((slug) => {
          const s = getScene(slug)!;
          return (
            <article key={slug} className="ed-tile">
              <Link href={s.path} className="ed-frame tall" tabIndex={-1} aria-hidden>
                <Photo slug={slug} alt="" sizes="(max-width: 860px) 178vw, 90vw" focusY={50} />
              </Link>
              <h2><span className="pillar">{s.pillar}</span> {s.tagline}</h2>
              <p>{s.invitation}</p>
              <Link className="ed-link" href={s.path}>{slug === "play" ? "Join the Social Club" : "Rest in the Retreat"}</Link>
            </article>
          );
        })}
      </section>

      <section className="creed" aria-label="What we believe">
        <div className="wrap-wide">
          <p className="reveal">The food is the invitation.</p>
          <p className="reveal">The community is the product.</p>
          <p className="reveal">The healing is the outcome.</p>
        </div>
      </section>

      <section className="ed-split wrap-wide" aria-labelledby="build-title">
        <Link href={building.path} className="ed-frame tall" tabIndex={-1} aria-hidden>
          <Photo slug="building" alt="" sizes="(max-width: 860px) 178vw, 100vw" focusY={50} />
        </Link>
        <div className="ed-split-text">
          <h2 id="build-title">{building.tagline}</h2>
          <p>{building.invitation}</p>
          <Link className="ed-link" href={building.path}>Follow the restoration</Link>
        </div>
      </section>

      {event && (
        <section className="nye" aria-labelledby="nye-title">
          <div className="nye-card">
            <span className="wax-seal" aria-hidden>U</span>
            <p className="nye-kicker">{event.kicker}</p>
            <h2 id="nye-title">{event.name}</h2>
            <p className="nye-date">{event.dateLabel}</p>
            <p>{event.summary}</p>
            <p>If an invitation reached you, your personal link opens the RSVP. If not, the Guest List hears about the next evening first.</p>
            <Link className="ed-link" href="/guest-list?interest=events">Hear about the next one</Link>
          </div>
        </section>
      )}

      <section className="ed-signup" aria-labelledby="gl-title">
        <div className="wrap-wide">
          <div>
            <h2 id="gl-title">Be the first through the door.</h2>
            <p>Launches, invitations and letters from Unkle, sent to the Guest List before anyone else.</p>
          </div>
          <GuestListForm compact interest="general" source="home-editorial" />
        </div>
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

/** A 3:2 detail of a room photograph, centred on an object. `w` is how much of the photo's width to show, in percent. */
function Detail({ scene, x, y, w }: { scene: Scene; x: number; y: number; w: number }) {
  const p = scene.photo!;
  const h = (w * p.width) / p.height / 1.5;
  const left = Math.min(100 - w, Math.max(0, x - w / 2));
  const top = Math.min(100 - h, Math.max(0, y - h / 2));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...photoProps(scene)}
      sizes="200vw"
      alt=""
      loading="lazy"
      decoding="async"
      className="detail"
      style={{ width: `${10000 / w}%`, left: `${(-left / w) * 100}%`, top: `${(-top / h) * 100}%` }}
    />
  );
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
  return <Detail scene={scene} x={h.x} y={h.y} w={h.crop ?? 34} />;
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

  // On phones the room tabs scroll sideways: bring the current one into view.
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const ul = tabs.current?.querySelector("ul");
    const here = ul?.querySelector<HTMLElement>("[aria-current]");
    if (ul && here) ul.scrollLeft = here.offsetLeft - (ul.clientWidth - here.offsetWidth) / 2;
  }, [slug]);

  const i = ROOM_ORDER.indexOf(slug);
  const next = getScene(ROOM_ORDER[(i + 1) % ROOM_ORDER.length])!;
  const prev = getScene(ROOM_ORDER[(i - 1 + ROOM_ORDER.length) % ROOM_ORDER.length])!;
  const goods = scene.hotspots.filter((h) => h.kind === "product" && getProduct(h.target));
  const doors = scene.hotspots.filter((h) => h.kind === "room" || h.kind === "link");
  const tales = scene.hotspots.filter((h) => h.kind === "story" || (h.kind === "event" && upcomingEvents().some((e) => e.slug === h.target)));
  const title = slug === "welcome" ? "The Welcome Hall" : `${scene.pillar ? scene.pillar + " " : ""}${scene.name}`;

  return (
    <>
      <nav ref={tabs} className="ed-rooms wrap-wide" aria-label="Rooms of the house">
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

      <section className="ed-room-hero" aria-labelledby="room-title">
        <figure className="ed-frame bleed">
          <Photo slug={slug} alt={scene.description} eager focusY={55} />
          <figcaption className="art-note on-photo">{scene.artLabel ?? "Concept rendering"}</figcaption>
        </figure>
        <div className="room-lead-text wrap-wide">
          <h1 id="room-title">{scene.pillar && <span className="pillar">{scene.pillar} </span>}{scene.tagline}</h1>
          <div>
            <p className="room-name">{title.replace(/^(Eat|Play|Heal)\. /, "")}</p>
            <p>{scene.invitation}</p>
          </div>
        </div>
      </section>

      {doors.length > 0 && slug === "welcome" && (
        <section className="ed-items wrap-wide" aria-labelledby="doors-title">
          <h2 id="doors-title">Choose a door</h2>
          <ul className="ed-grid doors">
            {doors.map((h) => (
              <li key={h.id}>
                <Link href={itemHref(scene, h)} className="ed-item">
                  <span className="ed-item-img"><ItemImage scene={scene} h={h} /></span>
                  <span className="ed-item-label">{h.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {goods.length > 0 && (
        <section className={`ed-items wrap-wide ${goods.length === 1 ? "single" : ""}`} aria-labelledby="goods-title">
          <h2 id="goods-title">{slug === "eat" ? "On the counter" : "On the tray"}</h2>
          <ul className="ed-grid goods">
            {goods.map((h) => {
              const p = getProduct(h.target)!;
              return (
                <li key={h.id}>
                  <Link href={`/products/${p.slug}`} className="ed-item">
                    <span className="ed-item-img"><ItemImage scene={scene} h={h} /></span>
                    <span className="ed-item-words">
                      <span className="ed-item-label">{p.name}</span>
                      <span className="ed-item-note">{p.short}</span>
                      <span className="pcard-meta"><span>{formatPrice(p.priceCents)}</span><span>{AVAILABILITY_LABEL[availabilityOf(p)]}</span></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tales.length > 0 && (
        <section className="tales wrap-wide" aria-labelledby="tales-title">
          <h2 id="tales-title">{slug === "building" ? "On the drafting table" : "Around the room"}</h2>
          <ul className={tales.length % 2 ? "odd" : undefined}>
            {tales.map((h) => {
              const story = h.kind === "story" ? getStory(h.target) : undefined;
              const ev = h.kind === "event" ? getEvent(h.target) : undefined;
              return (
                <li key={h.id}>
                  <Link href={itemHref(scene, h)} scroll={false} className="tale">
                    <span className="tale-img"><ItemImage scene={scene} h={h} /></span>
                    <span className="tale-words">
                      <span className="tale-title">{story?.title ?? ev?.name ?? h.label}</span>
                      <span className="tale-text">{story?.body[0] ?? ev?.summary}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <nav className="ed-next wrap-wide" aria-label="Continue through the house">
        {[prev, next].map((s, n) => (
          <Link key={s.slug} href={s.path} className="ed-next-card">
            <span className="ed-frame wide">
              <Photo slug={s.slug} alt="" sizes="(max-width: 860px) 100vw, 50vw" focusY={50} />
            </span>
            <span className="ed-next-dir">{n === 0 ? "Back to" : "On to"}</span>
            <span className="ed-next-name">
              {s.slug === "welcome" ? "The Welcome Hall" : s.name}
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

