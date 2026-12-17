"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { formatPrice, visibleProducts } from "@/lib/catalog";
import { SCENES } from "@/lib/scenes";
import { STORIES } from "@/lib/stories";

type Result = { title: string; href: string; kind: string; detail?: string };

function buildIndex(): (Result & { text: string })[] {
  const out: (Result & { text: string })[] = [];
  for (const p of visibleProducts()) out.push({ title: p.name, href: `/products/${p.slug}`, kind: "Product", detail: formatPrice(p.priceCents), text: `${p.name} ${p.short} ${p.story.join(" ")}` });
  for (const s of SCENES) {
    out.push({ title: s.name, href: s.path === "/" ? "/?street=1" : s.path, kind: "Room", detail: s.tagline, text: `${s.name} ${s.pillar ?? ""} ${s.description}` });
    for (const h of s.hotspots.filter((h) => h.kind === "story" || h.kind === "event")) {
      const story = STORIES.find((x) => x.slug === h.target);
      out.push({ title: h.label, href: `${s.path}?item=${h.id}`, kind: "Story", detail: s.name, text: `${h.label} ${story?.title ?? ""} ${story?.body.join(" ") ?? ""}` });
    }
  }
  out.push({ title: "Catering and private dining", href: "/catering", kind: "Page", text: "catering private dining dinner corporate chat chew holiday" });
  out.push({ title: "The Guest List", href: "/guest-list", kind: "Page", text: "guest list newsletter early access invitations" });
  return out;
}

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const index = useMemo(buildIndex, []);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length ? index.filter((r) => terms.every((t) => r.text.toLowerCase().includes(t))) : [];
  return (
    <section className="narrow section">
      <p className="kicker">Search</p>
      <h1>What are you looking for?</h1>
      <form role="search" onSubmit={(e) => { e.preventDefault(); router.replace(`/search?q=${encodeURIComponent(q)}`); }}>
        <div className="field">
          <label htmlFor="q" className="sr-only">Search UNK&apos;S</label>
          <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Coffee, tea, catering, the restoration..." autoFocus />
        </div>
      </form>
      <div role="status" aria-live="polite" className="muted small">
        {terms.length ? `${results.length} result${results.length === 1 ? "" : "s"}` : ""}
      </div>
      <ul className="results">
        {results.map((r) => (
          <li key={r.href}>
            <span className="kicker">{r.kind}</span>
            <Link href={r.href}>{r.title}</Link>
            {r.detail && <span className="muted"> · {r.detail}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
