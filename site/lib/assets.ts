// Resolves a public asset path. On the website it is a normal URL ("/rooms/eat-back.webp").
// The single-file prototype embeds every asset and registers them on window.__UNKS_ASSETS.
declare global {
  interface Window {
    __UNKS_ASSETS?: Record<string, string>;
  }
}

export function asset(path: string): string {
  if (typeof window !== "undefined" && window.__UNKS_ASSETS?.[path]) return window.__UNKS_ASSETS[path];
  return path;
}
