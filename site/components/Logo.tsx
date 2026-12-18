/* eslint-disable @next/next/no-img-element */
import { asset } from "@/lib/assets";

// The UNK'S brush-script logo (public/brand). Cream on dark grounds, green on ivory, gold for occasions.
const FILES = { ivory: "/brand/unks-logo-cream.webp", green: "/brand/unks-logo-green.webp", gold: "/brand/unks-logo-gold.webp" };

export function Logo({ tone = "ivory", height = 44 }: { tone?: "ivory" | "green" | "gold"; height?: number }) {
  return (
    <img
      src={asset(FILES[tone])}
      alt="UNK'S"
      width={Math.round((height * 688) / 572)}
      height={height}
      style={{ height, width: "auto" }}
    />
  );
}
