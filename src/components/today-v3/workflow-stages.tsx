"use client";

import { useEffect, useRef } from "react";
import { Check, LockKeyhole } from "lucide-react";

export const steps = [
  [
    "prepare",
    "Prepare",
    "Pre-session preparation",
    "Complete your required routine and confirm readiness before entering a new position.",
  ],
  ["plan", "Plan", "Trading plan", "Choose your markets, establish your bias and confirm the limits for today."],
  ["idea", "Idea", "Trade idea", "Identify the setup, record your reasoning and set the trade’s levels."],
  ["execution", "Execute", "Execution", "Check your entry and risk, then manage the position as it develops."],
  ["review", "Review", "Trade review", "Compare your decisions with the plan. Open trades support interim reviews."],
  ["summary", "Summary", "Daily summary", "Check settled results and outstanding work before closing your session."],
  ["refine", "Refine", "Refinement", "Capture the lesson you want to see when you next sit down to trade."],
] as const;
export type Step = (typeof steps)[number][0];
export type StepStatus = { done?: boolean; locked?: string; note: string };
export function WorkflowStages({
  active,
  status,
  onSelect,
}: {
  active: Step;
  status: Record<Step, StepStatus>;
  onSelect: (step: Step) => void;
}) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const rail = nav.current;
    if (!current || !rail) return;
    const center = () => {
      rail.scrollLeft = current.offsetLeft - (rail.clientWidth - current.clientWidth) / 2;
    };
    center();
    const resize = new ResizeObserver(center);
    resize.observe(rail);
    return () => resize.disconnect();
  }, [active]);
  return (
    <nav className="desk-steps" ref={nav} aria-label="Trading day progress">
      {steps.map(([key, label, title], i) => {
        const { done, locked, note } = status[key];
        return (
          <button
            type="button"
            key={key}
            data-step={key}
            aria-label={title + " · " + (locked ?? note)}
            title={locked ?? title}
            aria-current={active === key ? "step" : undefined}
            data-done={done}
            aria-disabled={!!locked}
            onClick={() => onSelect(key)}
          >
            <span>
              {locked ? <LockKeyhole size={14} /> : done ? <Check size={16} /> : String(i + 1).padStart(2, "0")}
            </span>
            <strong>{label}</strong>
            <small>{note}</small>
          </button>
        );
      })}
    </nav>
  );
}
