"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { navGroups } from "./app-sidebar";
import { TraditoriumMark } from "@/components/brand/traditorium-mark";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { Database, ListChecks, LogOut, Search } from "lucide-react";

import { SidebarTrigger } from "@/components/ui/sidebar";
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

export function Topbar({ user }: { user: { name?: string | null; email?: string | null } }) {
  const pathname = usePathname();
  const current = pathname.startsWith("/backtesting") ? "/backtesting" : pathname.startsWith("/journal") ? "/journal" : pathname.startsWith("/strategy-lab") ? "/strategy-lab" : pathname;
  const desk = ["/accounts","/goals","/achievements","/trades-album","/backtesting"].includes(current) || current === "/mindset" || current === "/analytics" || current === "/journal" || current === "/today" || current === "/strategy-lab";
  return (
    <header
      data-desk={desk}
      className="glass sticky top-0 z-10 flex h-14 items-center gap-2 rounded-none border-x-0 border-t-0 px-4"
    >
      {desk ? (
        <>
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold" aria-label="Traditorium dashboard">
            <span className="brand-chip grid size-8 place-items-center rounded-lg">
              <TraditoriumMark className="size-5" />
            </span>
            <span className="hidden xl:inline">Traditorium</span>
          </Link>
          <nav className="hidden lg:flex gap-1 mx-3 rounded-[var(--inset-radius)] border border-border bg-muted/40 p-0.5" aria-label="Workspaces">
            {navGroups
              .flatMap((g) => g.items)
              .filter((i) => ["/dashboard", "/today", "/journal", "/analytics", "/strategy-lab"].includes(i.href))
              .map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  aria-current={i.href === current ? "page" : undefined}
                  className="whitespace-nowrap rounded-lg px-2 py-2 text-sm hover:bg-accent aria-[current=page]:bg-primary/10 aria-[current=page]:text-primary"
                >
                  {i.label}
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
                    <DropdownMenuItem key={i.href} render={<Link href={i.href} />}>
                      {" "}
                      <i.icon />
                      {i.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              ))}
              <DropdownMenuItem render={<Link href="/settings" />}>Preferences</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      ) : (
        <SidebarTrigger />
      )}
      <Separator orientation="vertical" className="h-5" />

      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("open-command-search"))}
        className="group flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-border bg-background/50 px-3 text-sm text-muted-foreground shadow-sm transition-colors hover:border-ring/40 hover:text-foreground"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search…</span>
        <kbd className="pointer-events-none hidden items-center gap-0.5 rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </button>

      <div className="flex-1" />

      <ThemeToggle />

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button aria-label="Account menu" variant="ghost" className="gap-2 px-2" />}>
          <Avatar className="size-7">
            <AvatarFallback className="text-xs">{initialsFrom(user.name, user.email)}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm sm:inline">{user.name ?? user.email}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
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
