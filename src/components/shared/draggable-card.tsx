"use client";
import { Reorder, useDragControls, useReducedMotion } from "motion/react";
import { ChevronDown, GripVertical } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuItem } from "@/components/ui/context-menu";
import { movement } from "./motion-tokens";

/** Compose in Reorder.Group. Only the handle starts a drag, so links, text selection and touch scrolling remain usable. */
export function DraggableCard({
  value,
  title,
  children,
  minimized,
  onToggle,
  onMove,
  first,
  last,
}: {
  value: string;
  title: string;
  children: ReactNode;
  minimized: boolean;
  onToggle?: () => void;
  onMove: (step: -1 | 1) => void;
  first: boolean;
  last: boolean;
}) {
  const [lifting, setLifting] = useState(false);
  const dragged = useRef(false);
  const controls = useDragControls();
  const reduce = useReducedMotion();
  const id = useId();
  const [showMoves, setShowMoves] = useState(false);
  return (
    <Reorder.Item
      value={value}
      onDragStart={() => {
        dragged.current = true;
        setLifting(true);
      }}
      data-lifting={lifting}
      onDragEnd={() => setLifting(false)}
      whileDrag={reduce ? {} : { scale: 1.012 }}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      transition={reduce ? { duration: 0 } : movement.layout}
      className="relative rounded-panel border border-divider bg-surface text-sm shadow-surface"
      data-card={value}
    >
      <ContextMenu
        actions={
          <>
            <ContextMenuItem disabled={first} onClick={() => onMove(-1)}>
              Move up
            </ContextMenuItem>
            <ContextMenuItem disabled={last} onClick={() => onMove(1)}>
              Move down
            </ContextMenuItem>
            {onToggle && <ContextMenuItem onClick={onToggle}>{minimized ? "Expand" : "Minimize"}</ContextMenuItem>}
          </>
        }
      >
        <div className="flex items-center gap-1 p-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="touch-none cursor-grab active:cursor-grabbing"
            aria-label={"Reorder " + title}
            title="Drag or use ↑ and ↓"
            aria-expanded={showMoves}
            aria-keyshortcuts="ArrowUp ArrowDown"
            onPointerDown={(e) => {
              dragged.current = false;
              if (e.button === 0) controls.start(e);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                onMove(e.key === "ArrowUp" ? -1 : 1);
              }
            }}
            onClick={(event) => {
              if (!dragged.current || event.detail === 0) setShowMoves((v) => !v);
            }}
          >
            <GripVertical />
          </Button>
          {onToggle ? (
            <button
              type="button"
              className="flex min-h-9 flex-1 items-center justify-between rounded-control pr-2 text-left font-semibold focus-visible:outline-ring"
              aria-expanded={!minimized}
              aria-controls={id}
              onClick={onToggle}
            >
              {title}
              <ChevronDown size={16} className={minimized ? "-rotate-90" : ""} />
            </button>
          ) : (
            <h3 className="font-semibold">{title}</h3>
          )}
        </div>
      </ContextMenu>
      {showMoves && (
        <div className="flex gap-1 px-3 pb-2">
          <Button size="sm" variant="outline" disabled={first} onClick={() => onMove(-1)}>
            Move up
          </Button>
          <Button size="sm" variant="outline" disabled={last} onClick={() => onMove(1)}>
            Move down
          </Button>
        </div>
      )}
      <div id={id} inert={minimized} className="rail-fold" data-folded={minimized}>
        <div className="min-h-0 overflow-clip">
          <div className="rail-padding px-4 pb-4">{children}</div>
        </div>
      </div>
    </Reorder.Item>
  );
}
