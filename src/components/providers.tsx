"use client";

import { MotionConfig } from "motion/react";
import { SessionProvider } from "next-auth/react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TooltipProvider>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <Toaster
          richColors
          position="top-right"
          closeButton
          duration={3500}
          visibleToasts={3}
        />
      </TooltipProvider>
    </SessionProvider>
  );
}
