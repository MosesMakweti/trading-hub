"use client";
import { ContextMenu as Menu } from "@base-ui/react/context-menu";
import type { ReactNode } from "react";

export function ContextMenu({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <Menu.Root>
      <Menu.Trigger>{children}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="z-[70]" sideOffset={4}>
          <Menu.Popup className="glass-popup min-w-40 rounded-control p-1 text-sm text-popover-foreground shadow-floating outline-none">
            {actions}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
export function ContextMenuItem({ children, onClick, disabled }: Menu.Item.Props) {
  return (
    <Menu.Item
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-control px-3 py-2 outline-none data-highlighted:bg-accent data-disabled:opacity-50"
    >
      {children}
    </Menu.Item>
  );
}
