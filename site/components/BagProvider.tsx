"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, isPurchasable } from "@/lib/catalog";
import { track } from "@/lib/analytics";

export type BagLine = { slug: string; qty: number };

type BagCtx = {
  lines: BagLine[];
  count: number;
  subtotalCents: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, qty?: number, source?: string) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  announce: string;
};

const Ctx = createContext<BagCtx | null>(null);
const KEY = "unks_bag_v1";

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([]);
  const [open, setOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BagLine[];
        setLines(parsed.filter((l) => getProduct(l.slug) && l.qty > 0));
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, loaded]);

  const add = useCallback((slug: string, qty = 1, source = "unknown") => {
    const p = getProduct(slug);
    if (!p || !isPurchasable(p)) return;
    setLines((prev) => {
      const found = prev.find((l) => l.slug === slug);
      if (found) return prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(l.qty + qty, 10) } : l));
      return [...prev, { slug, qty }];
    });
    setAnnounce(`${p.name} added to your bag.`);
    track("added_to_bag", { product: slug, source });
  }, []);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) =>
      qty <= 0 ? prev.filter((l) => l.slug !== slug) : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, 10) } : l)),
    );
  }, []);

  const remove = useCallback((slug: string) => setLines((prev) => prev.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotalCents = lines.reduce((n, l) => n + (getProduct(l.slug)?.priceCents ?? 0) * l.qty, 0);
    return { lines, count, subtotalCents, open, setOpen, add, setQty, remove, clear, announce };
  }, [lines, open, add, setQty, remove, clear, announce]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </Ctx.Provider>
  );
}

export function useBag() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBag must be used inside BagProvider");
  return ctx;
}
