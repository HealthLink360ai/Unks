import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://unksbytru.com";
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/invite", "/bag", "/account"] }], sitemap: `${base}/sitemap.xml` };
}
