import type { MetadataRoute } from "next";
import { visibleProducts } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://unksbytru.com";
  const paths = ["/", "/house", "/house/eat", "/house/play", "/house/heal", "/house/building", "/market", "/market/morning-ritual", "/guest-list", "/catering", "/events", "/preview", "/privacy"];
  return [...paths, ...visibleProducts().map((p) => `/products/${p.slug}`)].map((p) => ({ url: `${base}${p}` }));
}
