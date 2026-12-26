"use client";
import { usePathname } from "next/navigation";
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
export default function WorkspaceFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  const root = path.split("/")[1];
  const settings = root === "settings";
  const title = settings
    ? "Preferences"
    : (navGroups.flatMap((g) => g.items).find((i) => i.href === "/" + root)
        ?.label ?? "Traditorium");
  return (
    <>
      <div key={path} className="suite-scroll" data-area={root}>
        {settings && (
          <nav className="pref-nav" aria-label="Preferences">
            {preferences.map(([url, label]) => (
              <Link
                key={url}
                href={url}
                aria-current={path === url ? "page" : undefined}
              >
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
