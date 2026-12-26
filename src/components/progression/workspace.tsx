"use client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Landmark, Flag, Award } from "lucide-react";
import { MarketStatusCompact } from "@/components/brand/market-sessions";
import {
  PrivacyModeProvider,
  PrivacyModeToggle,
  useDashboardPrivacy,
} from "@/components/dashboard/privacy-mode";
import "./workspace.css";

const areas = [
  { path: "/accounts", title: "Accounts", icon: Landmark },
  { path: "/goals", title: "Goals", icon: Flag },
  { path: "/achievements", title: "Achievements", icon: Award },
];
export default function Workspace({ children }: { children: React.ReactNode }) {
  return (
    <PrivacyModeProvider>
      <Frame>{children}</Frame>
    </PrivacyModeProvider>
  );
}
function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const current = areas.find((a) => a.path === path) ?? areas[0];
  const masked = useDashboardPrivacy() && current.path === "/accounts";
  return (
    <>
      <div className="growth-scroll">
        <div className="growth">
          <div className="growth-head">
            <h1>
              <current.icon />
              {current.title}
            </h1>
            <nav aria-label="Capital and progress">
              {areas.map((a) => (
                <Link
                  key={a.path}
                  href={a.path}
                  aria-current={path === a.path ? "page" : undefined}
                >
                  {a.title}
                </Link>
              ))}
            </nav>
            <div>
              {current.path === "/accounts" ? (
                <PrivacyModeToggle />
              ) : (
                <Link href="/today">
                  Today{" "}
                  <ArrowUpRight
                    aria-hidden
                    size={15}
                    className="inline-block"
                  />
                </Link>
              )}
            </div>
          </div>
          {masked ? (
            <div className="glass panel" role="status">
              Privacy mode is on. Use the eye icon to show account balances and
              trades.
            </div>
          ) : (
            children
          )}
        </div>
      </div>
      <footer className="growth-status">
        <span>{current.title}</span>
        <MarketStatusCompact />
      </footer>
    </>
  );
}
