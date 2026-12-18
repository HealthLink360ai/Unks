"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getScene, sceneHref, type Hotspot, type Scene } from "@/lib/scenes";
import { getStory } from "@/lib/stories";
import { getEvent } from "@/lib/events";
import { getProduct } from "@/lib/catalog";
import { markMode, track } from "@/lib/analytics";
import { asset } from "@/lib/assets";
import { Sheet } from "./Sheet";
import { ProductQuick } from "./ProductBits";
import { GuestListForm } from "./Forms";

type Leaving = { x: number; y: number } | null;

export function Room({ slug, intro }: { slug: Scene["slug"]; intro?: React.ReactNode }) {
  const scene = getScene(slug)!;
  const router = useRouter();
  const params = useSearchParams();
  const viewport = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState<Leaving>(null);
  const [showAll, setShowAll] = useState(false);
  const itemId = params.get("item");
  const active = scene.hotspots.find((h) => h.id === itemId) ?? null;

  // A new room always arrives fully visible, even when the component is reused.
  useEffect(() => setLeaving(null), [slug]);

  useEffect(() => {
    markMode("explore");
    track("room_viewed", { room: slug });
    if (slug !== "arrival") track("house_entered", { room: slug });
    const v = viewport.current;
    if (v) requestAnimationFrame(() => {
      if (v.scrollWidth <= v.clientWidth) return;
      const focus = (getScene(slug)?.focusX ?? 50) / 100;
      v.scrollLeft = Math.max(0, Math.min(v.scrollWidth - v.clientWidth, v.scrollWidth * focus - v.clientWidth / 2));
    });
    if (v && v.scrollWidth > v.clientWidth) {
      const focus = (getScene(slug)?.focusX ?? 50) / 100;
      v.scrollLeft = Math.max(0, Math.min(v.scrollWidth - v.clientWidth, v.scrollWidth * focus - v.clientWidth / 2));
    }
  }, [slug]);

  useEffect(() => {
    if (active) track("hotspot_opened", { room: slug, item: active.id, kind: active.kind });
  }, [active, slug]);

  // Gentle parallax on devices with a fine pointer, unless reduced motion is requested.
  useEffect(() => {
    const v = viewport.current;
    if (!v) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = v.getBoundingClientRect();
        v.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * -2).toFixed(3));
        v.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * -1).toFixed(3));
      });
    };
    v.addEventListener("pointermove", onMove);
    return () => {
      v.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = useCallback(
    (href: string, origin?: { x: number; y: number }) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || !origin) return router.push(href);
      setLeaving(origin);
      window.setTimeout(() => router.push(href), 650);
    },
    [router],
  );

  const open = (h: Hotspot) => {
    if (h.kind === "room") return go(sceneHref(h.target), { x: h.x, y: h.y });
    if (h.kind === "link") return go(h.target, { x: h.x, y: h.y });
    router.replace(`${scene.path}?item=${h.id}`, { scroll: false });
  };
  const close = () => router.replace(scene.path, { scroll: false });

  return (
    <div className={`room room-${slug}`}>
      <div
        className={`viewport ${leaving ? "leaving" : ""}`}
        ref={viewport}
        style={leaving ? ({ ["--ox" as string]: `${leaving.x}%`, ["--oy" as string]: `${leaving.y}%` } as React.CSSProperties) : undefined}
      >
        <div
          className={`stage ${scene.photo ? "stage-photo" : ""}`}
          style={
            scene.photo
              ? ({ ["--ar" as string]: scene.photo.width / scene.photo.height, ["--fy" as string]: `${scene.photo.focusY}%` } as React.CSSProperties)
              : undefined
          }
        >
          {scene.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset(`${scene.photo.base}-${scene.photo.widths[0]}.webp`)}
              srcSet={
                typeof window !== "undefined" && window.__UNKS_ASSETS
                  ? undefined
                  : scene.photo.widths.map((w) => `${scene.photo!.base}-${w}.webp ${w}w`).join(", ")
              }
              sizes={`max(100vw, ${(scene.photo.width / scene.photo.height).toFixed(3)} * 100svh)`}
              alt=""
              className="layer-img photo-img"
              style={{ ["--drift" as string]: 8 } as React.CSSProperties}
              width={scene.photo.width}
              height={scene.photo.height}
              decoding="async"
              fetchPriority="high"
              draggable={false}
            />
          ) : (
            scene.layers?.map((l, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={l.src}
                src={asset(l.src)}
                alt=""
                className="layer-img"
                style={{ ["--drift" as string]: l.drift } as React.CSSProperties}
                width={1600}
                height={900}
                decoding="async"
                fetchPriority={i === 0 ? "high" : "auto"}
                draggable={false}
              />
            ))
          )}
          {scene.signs?.map((sg) => (
            <span key={sg.text} className="room-sign" style={{ left: `${sg.x}%`, top: `${sg.y}%` }} aria-hidden="true">
              {sg.text}
            </span>
          ))}
          <ul className={`hotspots ${showAll ? "show-all" : ""}`} aria-label={`Things to explore in ${scene.name}`}>
            {scene.hotspots.map((h) => (
              <li key={h.id} style={{ left: `${h.x}%`, top: `${h.y}%` }}>
                <button className={`hotspot kind-${h.kind}`} onClick={() => open(h)} aria-haspopup={h.kind === "room" || h.kind === "link" ? undefined : "dialog"}>
                  <span className="ring" aria-hidden />
                  <span className="hs-label">{h.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <span className="provisional-tag">{scene.artLabel ?? "Provisional illustration"}</span>

      {intro ? (
        <div className="room-caption arrival-bar">{intro}</div>
      ) : (
        <>
          <div className="room-caption">
            <p className="kicker on-dark">
              {scene.pillar ? `${scene.pillar} · ${scene.name}` : scene.name}
            </p>
            <h1>{scene.tagline}</h1>
          </div>
          <div className="room-tools">
            <button type="button" className="btn ghost-dark" aria-pressed={showAll} onClick={() => setShowAll((v) => !v)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              {showAll ? "Hide labels" : "Show what's here"}
            </button>
            <a href="#room-index" className="btn ghost-dark">
              What&apos;s in this room
            </a>
          </div>
        </>
      )}

      <Sheet open={!!active} onClose={close} label={active?.label ?? "Details"} side="right">
        {active && <HotspotPanel hotspot={active} />}
      </Sheet>
    </div>
  );
}

export function HotspotPanel({ hotspot }: { hotspot: Hotspot }) {
  if (hotspot.kind === "product") {
    const p = getProduct(hotspot.target);
    return p ? <ProductQuick product={p} source="room" /> : null;
  }
  if (hotspot.kind === "event") {
    const e = getEvent(hotspot.target);
    if (!e) return null;
    return (
      <div className="panel">
        <p className="kicker">{e.kicker}</p>
        <h2>{e.name}</h2>
        <p className="panel-date">{e.dateLabel}</p>
        <p>{e.summary}</p>
        <div className="notice">Have an invitation? Use the personal link in it to RSVP.</div>
        <hr className="rule" />
        <h3>Hear about the next gathering</h3>
        <GuestListForm compact interest="events" source="room-invitation" />
      </div>
    );
  }
  const s = getStory(hotspot.target);
  if (!s) return null;
  return (
    <div className="panel">
      <p className="kicker">{s.kicker}</p>
      <h2>{s.title}</h2>
      <div className={s.slug === "welcome-letter" ? "letter" : undefined}>
        {s.body.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      {s.cta &&
        (s.cta.external ? (
          <a className="btn" href={s.cta.href} target="_blank" rel="noopener noreferrer">
            {s.cta.label}
            <span className="sr-only"> (opens a new tab)</span>
          </a>
        ) : (
          <Link className="btn" href={s.cta.href}>
            {s.cta.label}
          </Link>
        ))}
      {s.guestListInterest && (
        <>
          <hr className="rule" />
          <h3>Be the first to know</h3>
          <GuestListForm compact interest={s.guestListInterest} source={`story-${s.slug}`} />
        </>
      )}
    </div>
  );
}

/** Server-friendly list of a room's contents: for search engines, screen readers and failed graphics. */
export function RoomIndex({ slug }: { slug: Scene["slug"] }) {
  const scene = getScene(slug)!;
  const hrefFor = (h: Hotspot) => {
    if (h.kind === "product") return `/products/${h.target}`;
    if (h.kind === "room") return sceneHref(h.target);
    if (h.kind === "link") return h.target;
    return `${scene.path}?item=${h.id}`;
  };
  return (
    <section id="room-index" className="room-index" aria-labelledby="room-index-title">
      <div className="wrap">
        <p className="kicker">{scene.pillar ?? "The house"}</p>
        <h2 id="room-index-title">In {scene.name}</h2>
        <p className="muted">{scene.description}</p>
        <ul className="index-list">
          {scene.hotspots.map((h) => (
            <li key={h.id}>
              <Link href={hrefFor(h)} scroll={h.kind !== "story" && h.kind !== "event"}>
                {h.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/market">The Market</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
