"use client";
import { useEffect, useState, useSyncExternalStore, useRef } from "react";
import { usePathname } from "next/navigation";
import { PanelRight, PanelLeft, X, Minimize2, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Topbar } from "./topbar";
import { limitReached, restoreRails, type Rails, type Side, type Layout } from "./rail-preferences";
import { InformationRail, useBrief } from "./information-rail";
import "./rails.css";

const wide = "(min-width: 1440px)";
function subscribe(fn: () => void) {
  const query = matchMedia(wide);
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
}
const sides = ["left", "right"] as const;
const headings = { left: "Trading desk", right: "Daily brief" };
export function DeskShell({ user }: { user: { id: string; name?: string | null; email?: string | null } }) {
  const path = usePathname();
  const desktop = useSyncExternalStore(
    subscribe,
    () => matchMedia(wide).matches,
    () => false,
  );
  const storageKey = "traditorium:rails:v2:" + user.id;
  const [state, setLayout] = useState<Rails>(() => {
    try {
      return restoreRails(
        localStorage.getItem(storageKey),
        localStorage.getItem("traditorium:rail:v1:" + user.id),
      );
    } catch {
      return restoreRails(null);
    }
  });
  const [drawer, setDrawer] = useState<{ side: Side; path: string } | null>(null);
  if (drawer && (desktop || drawer.path !== path)) setDrawer(null);
  const left = useRef<HTMLButtonElement>(null);
  const right = useRef<HTMLButtonElement>(null);
  const refs = { left, right };
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* Preferences still work in memory. */
    }
  }, [state, storageKey]);
  const visible = (side: Side) => (desktop ? state[side].open : drawer?.side === side);
  const brief = useBrief(path, desktop || visible("left") || visible("right"));
  const change = (side: Side, patch: Partial<Layout>) =>
    setLayout((prev) => ({ ...prev, [side]: { ...prev[side], ...patch } }));
  function toggle(side: Side, open: boolean) {
    if (desktop) change(side, { open });
    else setDrawer(open ? { side, path } : null);
  }
  return (
    <>
      <Topbar
        user={user}
        railTrigger={
          <>
            {sides.map((side) => {
              const Icon = side === "left" ? PanelLeft : PanelRight;
              const d = brief.failed ? null : brief.data;
              const critical = side === "left" && d && limitReached(d);
              const count = d && (side === "left" ? d.pendingCount : d.open);
              const status = critical
                ? "Daily trade limit reached"
                : count
                  ? count + (side === "left" ? " awaiting review" : " open trades")
                  : "";
              return (
                <Button
                  key={side}
                  ref={refs[side]}
                  data-rail-trigger={side}
                  size="icon"
                  variant="ghost"
                  title={[headings[side], status].filter(Boolean).join(" · ")}
                  aria-description={status || undefined}
                  aria-label={side === "left" ? "Left information rail" : "Right information rail"}
                  aria-expanded={visible(side)}
                  aria-controls={visible(side) ? "rail-" + side : undefined}
                  onClick={() => toggle(side, !visible(side))}
                >
                  <Icon />
                  {!visible(side) && status && (
                    <span aria-hidden className="rail-badge" data-critical={!!critical}>
                      {critical ? "!" : count! > 9 ? "9+" : count}
                    </span>
                  )}
                </Button>
              );
            })}
          </>
        }
      />
      {sides.map((side) => {
        const layout = state[side];
        const title = headings[side];
        const density = (
          <Button
            variant="ghost"
            size="icon"
            title={layout.compact ? "Expand cards" : "Compact cards"}
            aria-label={title + " compact mode"}
            aria-pressed={layout.compact}
            onClick={() => change(side, { compact: !layout.compact })}
          >
            {layout.compact ? <Maximize2 /> : <Minimize2 />}
          </Button>
        );
        const rail = (
          <InformationRail
            path={path}
            brief={brief}
            side={side}
            layout={layout}
            change={(patch) => change(side, patch)}
            feed={state.feed}
            choose={(feed) => setLayout((prev) => ({ ...prev, feed }))}
          />
        );
        if (desktop)
          return (
            <aside
              key={side}
              className="brief-dock"
              inert={!visible(side)}
              data-open={visible(side)}
              data-side={side}
              data-compact={layout.compact}
              id={"rail-" + side}
              aria-label={title}
            >
              <div className="brief-heading">
                <h2 className="rail-title">{title}</h2>
                {density}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={"Collapse " + side + " rail"}
                  onClick={() => {
                    toggle(side, false);
                    refs[side].current?.focus();
                  }}
                >
                  <X />
                </Button>
              </div>
              {rail}
            </aside>
          );
        return (
          <Sheet key={side} open={visible(side)} onOpenChange={(open) => toggle(side, open)}>
            <SheetContent id={"rail-" + side} side={side} className="brief-sheet" finalFocus={refs[side]}>
              <div className="brief-heading pr-12!">
                <SheetTitle>{title}</SheetTitle>
                {density}
              </div>
              <SheetDescription className="sr-only">
                {side === "left"
                  ? "Live accounts, market sessions, strategy and reminders."
                  : "Market intelligence, live trades and trading day."}
              </SheetDescription>
              {rail}
            </SheetContent>
          </Sheet>
        );
      })}
    </>
  );
}
