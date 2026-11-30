// Brand backdrop — a non-interactive decorative layer behind the whole app
// (fixed, -z-10, pointer-events-none, aria-hidden).
//
// Light: the calm soft-blue fintech canvas — pale blue (#EAF5FD) lifted by two
// broad sky-blue (#D9EEFC / #B9DDF7) washes, so white cards read as raised.
// Dark: the midnight (#030407) foundation with one faint electric-cobalt top
// light — depth without colour noise.
//
// Both themes use the same composition (same wash positions and falloff); only
// the colours change, so a theme switch is a plain opacity crossfade of the
// dark layer over the light one. Pure CSS — no images to download.

const LIGHT =
  "radial-gradient(90% 60% at 85% -10%, var(--tdm-sky-2) 0%, transparent 60%)," +
  "radial-gradient(70% 55% at 0% 0%, var(--tdm-sky) 0%, transparent 65%)," +
  "linear-gradient(180deg, var(--tdm-pale) 0%, var(--tdm-pale) 100%)";

const DARK =
  "radial-gradient(90% 60% at 85% -10%, color-mix(in oklch, var(--tdm-cobalt) 22%, transparent) 0%, transparent 60%)," +
  "radial-gradient(70% 55% at 0% 0%, color-mix(in oklch, var(--tdm-cobalt) 9%, transparent) 0%, transparent 65%)," +
  "linear-gradient(180deg, var(--tdm-midnight) 0%, var(--tdm-midnight) 100%)";

export function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0" style={{ backgroundImage: LIGHT }} />
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none dark:opacity-100"
        style={{ backgroundImage: DARK }}
      />
    </div>
  );
}
