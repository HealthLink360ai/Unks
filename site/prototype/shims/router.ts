// In-memory router used by the single-file prototype in place of Next.js routing.
// The artifact frame cannot use path-based history, so routes live in memory.
type Listener = () => void;
let current = "/";
const listeners = new Set<Listener>();

export function getPath() { return current; }
export function subscribe(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; }
export function navigate(href: string, opts: { replace?: boolean; scroll?: boolean } = {}) {
  const url = new URL(href, "http://unks.local" + current);
  current = url.pathname + url.search;
  listeners.forEach((l) => l());
  if (opts.scroll !== false) window.scrollTo(0, 0);
}
