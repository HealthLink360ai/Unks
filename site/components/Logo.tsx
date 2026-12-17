/* eslint-disable @next/next/no-img-element */
// Uses the supplied logo files in /public/brand. Until Kenneth's brush-script files are
// dropped in (same file names), a clearly temporary stand-in is served.

export function Logo({ tone = "ivory", height = 30 }: { tone?: "ivory" | "green"; height?: number }) {
  return (
    <img
      src={
        tone === "ivory"
          ? process.env.NEXT_PUBLIC_LOGO_IVORY || "/brand/unks-logo-ivory.svg"
          : process.env.NEXT_PUBLIC_LOGO_GREEN || "/brand/unks-logo-green.svg"
      }
      alt="UNK'S"
      height={height}
      style={{ height, width: "auto" }}
    />
  );
}
