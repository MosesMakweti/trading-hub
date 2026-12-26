"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpenText,
  Flag,
  FlaskConical,
  History,
  Landmark,
  LayoutDashboard,
  PlaySquare,
  Settings,
  Sprout,
  Sun,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { TraditoriumMark } from "@/components/brand/traditorium-mark";
import { MarketStatusCompact } from "@/components/brand/market-sessions";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Navigation is grouped by what the trader is doing, not alphabetically:
// run the day → read performance → research → manage capital → grow.
export const navGroups = [
  {
    label: "Command",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/today", label: "Today", icon: Sun },
    ],
  },
  {
    label: "Performance",
    items: [
      { href: "/journal", label: "Journal", icon: BookOpenText },
      { href: "/trades-album", label: "Trades Album", icon: PlaySquare },
      { href: "/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/edge", label: "Edge Review", icon: TrendingUp },
    ],
  },
  {
    label: "Research",
    items: [
      { href: "/strategy-lab", label: "Strategy Lab", icon: FlaskConical },
      { href: "/backtesting", label: "Backtesting", icon: History },
    ],
  },
  {
    label: "Capital",
    items: [
      { href: "/accounts", label: "Accounts", icon: Landmark },
      { href: "/prop-firms", label: "Prop Firms", icon: Wallet },
    ],
  },
  {
    label: "Growth",
    items: [
      { href: "/discipline", label: "Discipline", icon: Target },
      { href: "/goals", label: "Goals", icon: Flag },
      { href: "/achievements", label: "Achievements", icon: Award },
      { href: "/mindset", label: "Mindset", icon: Sprout },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  if (pathname.startsWith("/backtesting") || ["/accounts","/goals","/achievements","/trades-album"].includes(pathname) || pathname === "/mindset" || pathname === "/analytics" || pathname === "/today" || pathname.startsWith("/journal") || pathname.startsWith("/strategy-lab")) return null;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          href="/dashboard" aria-label="Traditorium Dashboard"
          className="flex items-center gap-2.5 px-1 py-1.5 text-sm font-semibold tracking-tight"
        >
          <span className="brand-chip flex size-8 shrink-0 items-center justify-center rounded-lg">
            <TraditoriumMark className="size-4.5" />
          </span>
          <span className="group-data-[collapsible=icon]:hidden">
            Tradit<span className="font-mono font-medium text-primary">orium</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            <SidebarGroupLabel className="text-[11px] font-semibold">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} aria-label={item.label} />}
                      isActive={pathname.startsWith(item.href)}
                      tooltip={item.label}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <MarketStatusCompact className="group-data-[collapsible=icon]:hidden" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/settings" aria-label="Preferences" />}
              isActive={pathname.startsWith("/settings")}
              tooltip="Preferences"
            >
              <Settings />
              <span>Preferences</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
