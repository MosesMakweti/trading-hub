import { artSrc, type ArtScene } from "@/components/brand/module-art";

/**
 * ArtStrip — a module scene used as a quiet backdrop inside a card (product
 * tiles, visual account panels). Fades into the card surface from the right
 * so text on the left stays on a plain background. Decorative, lazy.
 */
export function ArtStrip({ scene, className = "" }: { scene: ArtScene; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-y-0 right-0 -z-10 w-3/5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static WebP rendition */}
      <img src={artSrc(scene, "light", 960)} alt="" loading="lazy" decoding="async" className="size-full object-cover object-right opacity-70 transition-transform duration-700 group-hover:scale-105 dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element -- small static WebP rendition */}
      <img src={artSrc(scene, "dark", 960)} alt="" loading="lazy" decoding="async" className="hidden size-full object-cover object-right opacity-80 transition-transform duration-700 group-hover:scale-105 dark:block" />
      <div className="absolute inset-0 bg-gradient-to-r from-card via-card/80 to-card/10" />
    </div>
  );
}
