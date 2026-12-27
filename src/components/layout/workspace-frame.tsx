"use client";
import { motion, useReducedMotion } from "motion/react";
import { movement } from "@/components/shared/motion-tokens";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { MarketStatusCompact } from "@/components/brand/market-sessions";
import { navGroups } from "./workspaces";
import "./workspace-frame.css";

const preferences = [
  ["/settings", "General"],
  ["/settings/routine", "Routine"],
  ["/settings/integrations", "Integrations"],
  ["/settings/data", "Import & export"],
  ["/settings/data-management", "Data management"],
];
export default function WorkspaceFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const path = usePathname();
  const root = path.split("/")[1];
  const settings = root === "settings";
  const title = settings
    ? "Preferences"
    : (navGroups.flatMap((g) => g.items).find((i) => i.href === "/" + root)?.label ?? "Traditorium");
  return (
    <>
      <div key={settings ? root : path} className="suite-scroll" data-area={root}>
        {settings && (
          <nav className="pref-nav" aria-label="Preferences">
            <select
              aria-label="Preferences section"
              value={path}
              className="w-full rounded-xl bg-background p-3 text-sm md:hidden"
              onChange={(e) => router.push(e.target.value)}
            >
              {preferences.map(([url, label]) => (
                <option key={url} value={url}>
                  {label}
                </option>
              ))}
            </select>
            {preferences.map(([url, label]) => (
              <Link key={url} href={url} aria-current={path === url ? "page" : undefined}>
                {path === url && (
                  <motion.span
                    aria-hidden
                    layoutId={reduce ? undefined : "preferences-tab"}
                    transition={movement.layout}
                    className="absolute inset-0 -z-10 rounded-[inherit] bg-(--tdm-cobalt)"
                  />
                )}
                {label}
              </Link>
            ))}
          </nav>
        )}
        {children}
      </div>
      <footer className="suite-status">
        <span>{title}</span>
        <MarketStatusCompact />
      </footer>
    </>
  );
}
