"use client";

// The front door. Scrolling walks the visitor up to the storefront; the two door leaves
// (cut from the photograph itself) swing inward and the Welcome Hall opens up behind them.
// With reduced motion, or without scripts, the storefront is a still photograph and
// "Come on in" links to the Welcome Hall page.

import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import { asset } from "@/lib/assets";
import { getScene, type Scene } from "@/lib/scenes";

// The door opening, as fractions of the square storefront photograph.
const DOOR = { x0: 0.4371, x1: 0.555, y0: 0.6742, y1: 0.88 };
const MID = 0.4966; // where the two leaves meet

const DOORS = [
  { label: "Eat.", note: "The Kitchen", href: "/house/eat", x: 20.2 },
  { label: "Heal.", note: "The Retreat", href: "/house/heal", x: 34.6 },
  { label: "Play.", note: "The Social Club", href: "/house/play", x: 65.6 },
  { label: "The Market", note: "Shop", href: "/market", x: 80.2 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function photo(slug: Scene["slug"]) {
  const p = getScene(slug)!.photo!;
  const small = asset(`${p.base}-${p.widths[0]}.webp`);
  const embedded = typeof window !== "undefined" && window.__UNKS_ASSETS;
  return {
    src: small,
    srcSet: embedded ? undefined : `${small} ${p.widths[0]}w, ${asset(`${p.base}-${p.widths[1]}.webp`)} ${p.widths[1]}w`,
  };
}

export function Entrance() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const street = useRef<HTMLDivElement>(null);
  const doors = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const hall = useRef<HTMLDivElement>(null);
  const hallImg = useRef<HTMLDivElement>(null);
  const hallWords = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const stopWalk = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current!;
    const box = pin.current!;
    let raf = 0;
    let shown = -1;

    const target = () => {
      const r = el.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(box).top) || 0;
      return clamp((top - r.top) / Math.max(1, r.height - box.clientHeight));
    };

    const draw = (p: number) => {
      const vw = box.clientWidth;
      const vh = box.clientHeight;
      const S = street.current!.offsetWidth;
      const x = street.current!.offsetLeft;
      const y = street.current!.offsetTop;
      const dx = ((DOOR.x0 + DOOR.x1) / 2) * S;
      const dy = ((DOOR.y0 + DOOR.y1) / 2) * S;
      const dw = (DOOR.x1 - DOOR.x0) * S;
      const dh = (DOOR.y1 - DOOR.y0) * S;

      // Walk: an even pace is an exponential zoom.
      const w = ease(span(p, 0.03, 0.8));
      const zMax = Math.max(vw / dw, vh / dh) * 1.06;
      const z = Math.pow(zMax, w);
      const drift = z === 1 ? 0 : (z - 1) / (zMax - 1);
      const settle = lerp(ease(span(p, 0.05, 0.5)) * 0.5, 1, Math.sqrt(drift));
      const cx = lerp(x + dx, vw / 2, settle);
      const cy = lerp(y + dy, vh / 2, settle);
      const t = `translate(${cx - x - dx * z}px, ${cy - y - dy * z}px) scale(${z})`;
      street.current!.style.transform = t;
      doors.current!.style.transform = t;

      // The leaves swing in.
      const open = ease(span(p, 0.2, 0.62));
      left.current!.style.transform = `rotateY(${open * 112}deg)`;
      right.current!.style.transform = `rotateY(${open * -112}deg)`;
      const shade = `brightness(${1 - open * 0.45})`;
      left.current!.style.filter = shade;
      right.current!.style.filter = shade;
      doors.current!.style.visibility = open < 1 ? "visible" : "hidden";

      // The hall, seen through the opening.
      const sw = dw * z;
      const sh = dh * z;
      const l = Math.max(0, cx - sw / 2);
      const r = Math.max(0, vw - cx - sw / 2);
      const top = Math.max(0, cy - sh / 2);
      const b = Math.max(0, vh - cy - sh / 2);
      hall.current!.style.clipPath = `inset(${top}px ${r}px ${b}px ${l}px)`;
      hall.current!.style.visibility = open > 0 ? "visible" : "hidden";
      const hs = Math.min(1, Math.max(sh / vh, sw / vw) * 1.02);
      hallImg.current!.style.transform = `translate(${(cx - vw / 2) * (hs < 1 ? 1 : 0)}px, ${(cy - vh / 2) * (hs < 1 ? 1 : 0)}px) scale(${hs})`;

      const arrive = span(p, 0.8, 0.93);
      hallWords.current!.style.opacity = String(arrive);
      hallWords.current!.style.visibility = arrive > 0.02 ? "visible" : "hidden";
      const leave = span(p, 0.02, 0.16);
      words.current!.style.opacity = String(1 - leave);
      words.current!.style.visibility = leave > 0.98 ? "hidden" : "visible";
    };

    const tick = () => {
      if (!street.current) return; // the visitor left mid-walk
      const to = target();
      const next = shown < 0 || Math.abs(to - shown) < 0.0006 ? to : shown + (to - shown) * 0.16;
      if (next !== shown) {
        shown = next;
        draw(shown);
      }
      raf = shown === to ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const resize = () => {
      shown = -1;
      kick();
    };
    el.classList.add("walk");
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      stopWalk.current?.();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", resize);
    };
  }, []);

  /** "Come on in" walks the visitor through the door. Any scroll or touch hands control back. */
  const comeIn = useCallback((e: React.MouseEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // follow the link instead
    e.preventDefault();
    const el = root.current!;
    const from = window.scrollY;
    const to = from + el.getBoundingClientRect().bottom - window.innerHeight;
    const t0 = performance.now();
    let on = true;
    const stop = () => {
      on = false;
      ["wheel", "touchstart", "keydown"].forEach((n) => window.removeEventListener(n, stop));
      stopWalk.current = null;
    };
    stopWalk.current = stop;
    ["wheel", "touchstart", "keydown"].forEach((n) => window.addEventListener(n, stop, { passive: true }));
    const step = (now: number) => {
      if (!on) return;
      const t = clamp((now - t0) / 4200);
      window.scrollTo(0, lerp(from, to, t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2));
      if (t < 1) requestAnimationFrame(step);
      else stop();
    };
    requestAnimationFrame(step);
  }, []);

  const front = photo("arrival");
  const inside = photo("welcome");
  const leaf = (side: "left" | "right") => {
    const x0 = side === "left" ? DOOR.x0 : MID;
    const x1 = side === "left" ? MID : DOOR.x1;
    const w = x1 - x0;
    const h = DOOR.y1 - DOOR.y0;
    const full = DOOR.x1 - DOOR.x0;
    return {
      box: { left: `${((x0 - DOOR.x0) / full) * 100}%`, width: `${(w / full) * 100}%` },
      img: { width: `${100 / w}%`, height: `${100 / h}%`, left: `${(-x0 / w) * 100}%`, top: `${(-DOOR.y0 / h) * 100}%` },
    };
  };
  const L = leaf("left");
  const R = leaf("right");

  return (
    <section className="enter" ref={root} aria-labelledby="hero-title">
      <div className="enter-pin" ref={pin}>
        <div className="enter-street">
          <div className="enter-photo" ref={street}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...front} sizes="max(100vw, 100vh)" alt="The UNK'S storefront at golden hour: walnut shopfront, brass lamps and double doors" fetchPriority="high" decoding="async" />
          </div>
        </div>

        <div className="enter-hall" ref={hall}>
          <div className="enter-hall-img" ref={hallImg}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...inside} sizes="max(100vw, 178vh)" alt="The Welcome Hall: four arched doorways around a walnut table with roses" decoding="async" />
          </div>
          <div className="enter-hall-words" ref={hallWords}>
            <div className="enter-signs">
              <ul>
                {DOORS.map((d) => (
                  <li key={d.href} style={{ "--x": `${d.x}%` } as React.CSSProperties}>
                    <Link href={d.href}>
                      <span className="sign-name">{d.label}</span>
                      <span className="sign-note">{d.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <p className="enter-welcome">We&apos;ve been expecting you.</p>
          </div>
        </div>

        <div className="enter-doors" ref={doors} aria-hidden>
          <div
            className="enter-opening"
            style={{ left: `${DOOR.x0 * 100}%`, top: `${DOOR.y0 * 100}%`, width: `${(DOOR.x1 - DOOR.x0) * 100}%`, height: `${(DOOR.y1 - DOOR.y0) * 100}%` }}
          >
            <div className="leaf left" ref={left} style={L.box}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...front} sizes="max(100vw, 100vh)" alt="" style={L.img} />
            </div>
            <div className="leaf right" ref={right} style={R.box}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img {...front} sizes="max(100vw, 100vh)" alt="" style={R.img} />
            </div>
          </div>
        </div>

        <div className="enter-words" ref={words}>
          <h1 id="hero-title">{getScene("arrival")!.tagline}</h1>
          <div className="enter-actions">
            <Link href="/house" className="btn gold" onClick={comeIn}>Come on in</Link>
            <Link href="/market" className="ed-link light">Shop the Market</Link>
          </div>
        </div>
        <span className="art-note on-photo">Concept rendering</span>
      </div>
    </section>
  );
}
