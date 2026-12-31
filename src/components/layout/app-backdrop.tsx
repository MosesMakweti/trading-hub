// Shared decorative layer. Dark uses the neutral canvas until artwork is approved.
const LIGHT =
  "radial-gradient(90% 60% at 85% -10%, var(--tdm-sky-2) 0%, transparent 60%)," +
  "radial-gradient(70% 55% at 0% 0%, var(--tdm-sky) 0%, transparent 65%)," +
  "linear-gradient(180deg, var(--tdm-pale) 0%, var(--tdm-pale) 100%)";

const DARK = "var(--background)";

export function AppBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0" style={{ backgroundImage: LIGHT }} />
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none dark:opacity-100"
        style={{ backgroundColor: DARK }}
      />
    </div>
  );
}
