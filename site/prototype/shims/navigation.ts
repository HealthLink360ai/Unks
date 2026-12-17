import { useSyncExternalStore } from "react";
import { getPath, navigate, subscribe } from "./router";

function usePath() { return useSyncExternalStore(subscribe, getPath, getPath); }

export function usePathname() { return usePath().split("?")[0]; }
export function useSearchParams() {
  const p = usePath();
  return new URLSearchParams(p.includes("?") ? p.slice(p.indexOf("?")) : "");
}
export function useRouter() {
  return {
    push: (href: string, o?: { scroll?: boolean }) => navigate(href, { scroll: o?.scroll }),
    replace: (href: string, o?: { scroll?: boolean }) => navigate(href, { replace: true, scroll: o?.scroll }),
    back: () => navigate("/house"),
    refresh: () => {},
    prefetch: () => {},
  };
}
export function notFound(): never { throw new Error("not found"); }
