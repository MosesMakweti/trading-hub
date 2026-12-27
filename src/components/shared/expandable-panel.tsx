"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { movement } from "./motion-tokens";

/** Base UI owns keyboard interaction and visibility. Retain nested form state on collapse. */
export function ExpandablePanel({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reduce = useReducedMotion();
  const transition = reduce ? { duration: 0 } : movement.disclosure;
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="glass">
      <CollapsibleTrigger className="flex w-full items-center justify-between gap-cluster rounded-panel p-panel text-left font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
        {title}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ rotate: open ? 180 : 0 }}
          transition={transition}
        >
          <ChevronDown size={16} />
        </motion.span>
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted>
        <motion.div
          initial={false}
          animate={{ opacity: open ? 1 : 0 }}
          transition={transition}
          className="border-t border-divider p-panel"
        >
          {children}
        </motion.div>
      </CollapsibleContent>
    </Collapsible>
  );
}
