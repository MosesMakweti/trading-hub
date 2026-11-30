import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { artSrc, artSrcSet, type ArtScene } from "@/components/brand/module-art";

/**
 * ModuleHero — the art-directed entrance to every Traditorium module.
 *
 * A cinematic scene (module-specific, see module-art.ts) layered under a
 * readability scrim, with the module's eyebrow, an oversized title, a short
 * purpose line, optional actions and an optional row of hero figures. Dark
 * mode shows the midnight grade; light mode shows the cobalt→sky gradient
 * grade ("blue gradient hero panel"). Text is white in both — the art keeps
 * the left side deep in both grades, and the scrim guarantees contrast.
 *
 * Sizes: `lg` for a module's home (cinematic), `md` for sub-pages, `sm` for
 * compact working pages (settings, forms) where data must stay above the fold.
 * Server component; motion is CSS-only and switched off for reduced motion.
 */
export function ModuleHero({
  scene,
  eyebrow,
  icon: Icon,
  title,
  description,
  actions,
  children,
  aside,
  size = "lg",
  className,
  priority = true,
}: {
  scene: ArtScene;
  eyebrow: string;
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Hero figures (HeroStatGrid) or any summary row under the title. */
  children?: ReactNode;
  /** Right-hand slot (e.g. a live widget), shown from `lg` up. */
  aside?: ReactNode;
  size?: "lg" | "md" | "sm";
  className?: string;
  /** Eager-load the art (the hero is above the fold on every page). */
  priority?: boolean;
}) {
  const sizes = "(min-width: 1280px) 1200px, 100vw";
  const loading = priority ? "eager" : "lazy";
  return (
    <section
      data-slot="module-hero"
      className={cn(
        "module-hero relative isolate overflow-hidden rounded-2xl border border-white/10 text-white shadow-elevated",
        "bg-[#0e3f94] dark:bg-brand-midnight",
        size === "lg" && "min-h-[15rem] sm:min-h-[17rem]",
        size === "md" && "min-h-[11rem]",
        size === "sm" && "min-h-[7.5rem]",
        className,
      )}
    >
      {/* Art — one grade per theme; decorative. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {/* eslint-disable-next-line @next/next/no-img-element -- static pre-optimised WebP renditions with srcset */}
        <img
          src={artSrc(scene, "light")}
          srcSet={artSrcSet(scene, "light")}
          sizes={sizes}
          alt=""
          loading={loading}
          decoding="async"
          className="hero-art absolute inset-0 size-full object-cover object-right dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- static pre-optimised WebP renditions with srcset */}
        <img
          src={artSrc(scene, "dark")}
          srcSet={artSrcSet(scene, "dark")}
          sizes={sizes}
          alt=""
          loading={loading}
          decoding="async"
          className="hero-art absolute inset-0 hidden size-full object-cover object-right dark:block"
        />
        {/* Readability scrim: deep on the left (text), open on the right (art). */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_47_115/0.92)_0%,rgb(14_63_148/0.78)_38%,rgb(14_63_148/0.25)_68%,transparent_85%)] dark:bg-[linear-gradient(90deg,rgb(3_4_7/0.94)_0%,rgb(3_4_7/0.8)_38%,rgb(3_4_7/0.25)_68%,transparent_85%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0b2f73]/55 to-transparent dark:from-brand-midnight/70" />
      </div>

      <div
        className={cn(
          "relative flex h-full flex-col gap-5 lg:flex-row lg:items-end lg:justify-between",
          size === "lg" ? "p-6 sm:p-8" : size === "md" ? "p-5 sm:p-6" : "p-4 sm:p-5",
        )}
      >
        <div className="hero-rise flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] text-white/85 uppercase backdrop-blur-sm">
              {Icon ? <Icon className="size-3.5 text-brand-lime" aria-hidden /> : <span className="size-1.5 rounded-full bg-brand-lime" aria-hidden />}
              {eyebrow}
            </span>
          </div>
          <div className="max-w-2xl">
            <h1
              className={cn(
                "font-semibold tracking-tight text-balance",
                size === "lg" ? "text-3xl sm:text-[2.6rem] sm:leading-[1.05]" : size === "md" ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
              )}
            >
              {title}
            </h1>
            {description && (
              <p className={cn("mt-2 max-w-xl text-white/75", size === "sm" ? "text-sm" : "text-sm sm:text-base")}>{description}</p>
            )}
          </div>
          {children && <div className="mt-1">{children}</div>}
          {actions && <div className="flex flex-wrap items-center gap-2 pt-1">{actions}</div>}
        </div>
        {aside && <div className="hero-rise hidden shrink-0 lg:block [animation-delay:120ms]">{aside}</div>}
      </div>
    </section>
  );
}

/** A grid of hero figures with hairline dividers. */
export function HeroStatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:items-end sm:gap-x-0 sm:divide-x sm:divide-white/15 [&>*]:sm:px-6 [&>*:first-child]:sm:pl-0",
        className,
      )}
    >
      {children}
    </dl>
  );
}

/**
 * HeroStat — a financial figure treated as a visual object: tabular,
 * oversized, with a quiet label above and an optional caption/delta below.
 * `tone="highlight"` renders the figure in acid lime (the one featured figure
 * of a hero); profit/loss stay semantic colours.
 */
export function HeroStat({
  label,
  value,
  caption,
  tone = "default",
  size = "md",
  className,
}: {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  tone?: "default" | "highlight" | "profit" | "loss" | "muted";
  size?: "xl" | "lg" | "md";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", size === "xl" && "col-span-2 sm:col-span-1", className)}>
      <dt className="text-[11px] font-medium tracking-[0.12em] text-white/60 uppercase">{label}</dt>
      <dd
        className={cn(
          "money mt-1 font-semibold tracking-tight tabular-nums",
          size === "xl" ? "text-4xl sm:text-5xl" : size === "lg" ? "text-3xl sm:text-4xl" : "text-2xl sm:text-[1.75rem]",
          tone === "highlight" && "text-brand-lime",
          tone === "profit" && "text-[#7ee2b8]",
          tone === "loss" && "text-[#ff9a94]",
          tone === "muted" && "text-white/70",
        )}
      >
        {value}
      </dd>
      {caption && <div className="mt-0.5 text-xs text-white/60">{caption}</div>}
    </div>
  );
}

/**
 * SectionHeading — the section introduction used inside module pages: an
 * eyebrow index, a title and a one-line purpose, with an optional right slot.
 * Gives long pages a deliberate rhythm instead of anonymous card stacks.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  icon: Icon,
  right,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
            <span className="h-px w-5 bg-primary" aria-hidden />
            {eyebrow}
          </div>
        )}
        <h2 className="mt-1 flex items-center gap-2 text-lg font-semibold tracking-tight">
          {Icon && <Icon className="size-4.5 text-primary" aria-hidden />}
          {title}
        </h2>
        {description && <p className="mt-0.5 max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {right}
    </div>
  );
}
