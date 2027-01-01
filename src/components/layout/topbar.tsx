"use client";

import { usePathname } from "next/navigation";
import "./topbar.css";
import { Menu } from "lucide-react";
import { navGroups } from "./workspaces";
import { TraditoriumMark } from "@/components/brand/traditorium-mark";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { Settings, Database, ListChecks, LogOut, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function initialsFrom(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "?";
  return source.slice(0, 1).toUpperCase();
}

export function Topbar({
  user,
  railTrigger,
}: {
  railTrigger?: React.ReactNode;
  user: { name?: string | null; email?: string | null };
}) {
  const pathname = usePathname();
  const current = "/" + pathname.split("/")[1];
  return (
    <header data-desk="true" className="desk-nav">
      <Link href="/dashboard" className="flex items-center gap-2 font-semibold" aria-label="Traditorium dashboard">
        <span className="brand-chip grid size-8 place-items-center rounded-lg">
          <TraditoriumMark className="size-5" />
        </span>
        <span className="hidden xl:inline">Traditorium</span>
      </Link>
      <nav className="desk-links" aria-label="Workspaces">
        {navGroups
          .flatMap((g) => g.items)
          .filter((i) =>
            [
              "/dashboard",
              "/today",
              "/journal",
              "/analytics",
              "/strategy-lab",
              "/backtesting",
              "/trades-album",
            ].includes(i.href),
          )
          .map((i) => (
            <Link
              key={i.href}
              href={i.href}
              aria-current={i.href === current ? "page" : undefined}
              title={i.label}
              aria-label={i.label}
            >
              <i.icon size={16} aria-hidden />
              <span>{i.label}</span>
            </Link>
          ))}
      </nav>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" aria-label="All workspaces" size="icon" />}>
          <Menu />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-[75dvh] w-60 overflow-auto">
          {navGroups.map((g) => (
            <DropdownMenuGroup key={g.label}>
              <DropdownMenuLabel>{g.label}</DropdownMenuLabel>
              {g.items.map((i) => (
                <DropdownMenuItem
                  key={i.href}
                  render={<Link href={i.href} aria-current={current === i.href ? "page" : undefined} />}
                >
                  {" "}
                  <i.icon />
                  {i.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          ))}
          <DropdownMenuItem
            render={<Link href="/settings" aria-current={current === "/settings" ? "page" : undefined} />}
          >
            Preferences
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation="vertical" className="h-5" />

      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("open-command-search"))}
        aria-label="Search workspaces and trades"
        className="desk-search group flex h-9 min-w-0 items-center gap-2 rounded-lg border border-border bg-background/50 px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:border-ring/40 hover:text-foreground"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search workspace</span>
        <kbd className="pointer-events-none hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </button>

      <div className="flex-1" />

      {railTrigger}
      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button aria-label="Account menu" variant="ghost" className="desk-profile gap-2 px-2" />}>
          <Avatar className="size-7">
            <AvatarFallback className="text-xs">{initialsFrom(user.name, user.email)}</AvatarFallback>
          </Avatar>
          <span className="hidden max-w-28 truncate text-sm xl:inline">{user.name ?? user.email}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            render={<Link href="/settings" aria-current={current === "/settings" ? "page" : undefined} />}
          >
            <Settings />
            Preferences
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/settings/routine" />}>
            <ListChecks />
            Pre-Session Routine
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/settings/data" />}>
            <Database />
            Export / Import data
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={() => signOut({ callbackUrl: "/login" })}>
            <LogOut />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
