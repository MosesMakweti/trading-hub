"use client";
import { Children, useRef, useState, type ReactNode } from "react";
import { flushPendingAutosaves } from "@/hooks/use-debounced-autosave";
import { toast } from "sonner";
const labels = ["Idea", "Execution", "Review", "Timeline", "Summary"];
export function RecordSections({ children, live, start }: { children: ReactNode; live: boolean; start: number }) {
  const [active, setActive] = useState(start);
  const [saving, setSaving] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  if (!live) return <div>{children}</div>;
  async function show(i: number) {
    if (saving || i === active) return;
    setSaving(true);
    try {
      if (!(await flushPendingAutosaves())) {
        toast.error("Resolve unsaved changes before switching sections.");
        return;
      }
      setActive(i);
      requestAnimationFrame(() => {
        panel.current?.focus({ preventScroll: true });
        const node = panel.current;
        if (
          node &&
          node.getBoundingClientRect().top < (node.closest(".journal-scroll")?.getBoundingClientRect().top ?? 0) + 68
        )
          node.scrollIntoView({ block: "start" });
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="j-sections">
      <nav aria-label="Trade record">
        {labels.map((label, i) => (
          <button key={label} type="button" aria-pressed={active === i} onClick={() => show(i)}>
            <small>0{i + 1}</small>
            {label}
          </button>
        ))}
      </nav>
      <div tabIndex={-1} ref={panel} aria-busy={saving} aria-label={labels[active]} role="region">
        {Children.map(children, (child, i) => (
          <div hidden={active !== i}>{child}</div>
        ))}
      </div>
    </div>
  );
}
