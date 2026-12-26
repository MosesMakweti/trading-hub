"use client";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useSyncExternalStore } from "react";
const subscribe = () => () => {};
export function Appearance() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <section className="glass panel space-y-3">
      <h2>Appearance</h2>
      <div
        className="grid grid-cols-2 gap-3"
        role="group"
        aria-label="Appearance"
      >
        {(["dark", "light"] as const).map((mode) => (
          <button
            type="button"
            key={mode}
            aria-pressed={mounted && resolvedTheme === mode}
            onClick={() => setTheme(mode)}
            className="pref-theme"
          >
            <span data-mode={mode} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            {mode === "dark" ? <Moon /> : <Sun />}
            {mode === "dark" ? "Midnight" : "Daylight"}
          </button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Applies across Traditorium on this browser.
      </p>
    </section>
  );
}
