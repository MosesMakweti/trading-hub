"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";

const STORAGE_KEY = "traditorium-privacy-mode";

const PrivacyModeContext = createContext<{ enabled: boolean; toggle: () => void } | null>(null);

/** Mask before hydration so saved privacy mode never flashes a balance. */
export function PrivacyModeProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    // One-time read from localStorage (an external system unreachable during
    // SSR/the first client render) — no reactive subscription to set up.
    try {
      const stored = localStorage.getItem(STORAGE_KEY) === "1";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEnabled(stored);
    } catch {
      // Keep amounts masked when storage is unavailable.
    }
  }, []);

  function toggle() {
    setEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  return (
    <PrivacyModeContext.Provider value={{ enabled, toggle }}>
      <div className={enabled ? "privacy-mode" : undefined}>{children}</div>
    </PrivacyModeContext.Provider>
  );
}

export function useDashboardPrivacy() {
  return useContext(PrivacyModeContext)?.enabled ?? false;
}

export function PrivacyModeToggle() {
  const ctx = useContext(PrivacyModeContext);
  if (!ctx) return null;
  const Icon = ctx.enabled ? EyeOff : Eye;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={ctx.enabled ? "Disable privacy mode" : "Enable privacy mode"}
      aria-pressed={ctx.enabled}
      onClick={ctx.toggle}
      className={ctx.enabled ? "border-primary/50 text-primary" : undefined}
    >
      <Icon />
    </Button>
  );
}
