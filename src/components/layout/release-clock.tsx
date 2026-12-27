"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { remaining, type Release } from "./rail-preferences";

export function ReleaseClock({ release, save }: { release?: Release; save: (value?: Release) => void }) {
  const [now, setNow] = useState<number>();
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!release) return;
    const tick = () => setNow(Date.now());
    tick();
    if (release.at <= Date.now()) return;
    const timer = setInterval(() => {
      tick();
      if (Date.now() >= release.at) clearInterval(timer);
    }, 10000);
    return () => clearInterval(timer);
  }, [release]);
  if (release)
    return (
      <div className="release-clock">
        <div className="flex justify-between gap-1">
          <b>{now ? remaining(release.at, now) : "…"}</b>
          <span data-impact={release.impact}>
            {release.impact === "Unrated" ? "Unrated" : release.impact + " impact"}
          </span>
        </div>
        <p>
          My release ·{" "}
          {new Date(release.at).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
        <Button variant="ghost" size="sm" onClick={() => save()}>
          Clear countdown
        </Button>
      </div>
    );
  return (
    <details className="release-clock">
      <summary>Set release countdown</summary>
      <form
        className="grid gap-2 pt-2"
        onSubmit={(e) => {
          e.preventDefault();
          const values = new FormData(e.currentTarget);
          const at = new Date(String(values.get("at"))).getTime();
          if (!Number.isFinite(at) || at <= Date.now()) {
            setError(true);
            return;
          }
          save({ at, impact: values.get("impact") as Release["impact"] });
          setError(false);
        }}
      >
        <label>
          Release in local time
          <Input type="datetime-local" required name="at" />
        </label>
        <label>
          My impact rating
          <select className="block w-full bg-background rounded-md p-2" name="impact">
            {["Unrated", "High", "Medium", "Low"].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        {error && <p role="alert">Choose a future time.</p>}
        <Button size="sm" type="submit">
          Start countdown
        </Button>
      </form>
    </details>
  );
}
