"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function ProductViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    track("product_viewed", { product: slug, source: "product-page" });
  }, [slug]);
  return null;
}
