"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive, ArchiveRestore, Copy, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { TAG_STYLES, colorForName } from "@/components/ui/tag";
import { cn } from "@/lib/utils";
import { StrategyStatusBadge } from "@/components/strategy-lab/strategy-status-badge";
import { RenameStrategyDialog } from "@/components/strategy-lab/rename-strategy-dialog";
import { deleteStrategy, duplicateStrategy, setStrategyStatus } from "@/actions/strategies.actions";
import type { LabStrategy } from "./lab-insights";
import { ArrowUpRight } from "lucide-react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
}

export function StrategyCard({ strategy, featured = false }: { strategy: LabStrategy; featured?: boolean }) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isArchived = strategy.status === "ARCHIVED";

  function handleDuplicate() {
    startTransition(async () => {
      const result = await duplicateStrategy(strategy.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Strategy duplicated.");
      router.refresh();
    });
  }

  function handleArchiveToggle() {
    startTransition(async () => {
      const result = await setStrategyStatus(strategy.id, isArchived ? "DRAFT" : "ARCHIVED");
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(isArchived ? "Strategy restored." : "Strategy archived.");
      router.refresh();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteStrategy(strategy.id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setDeleteOpen(false);
      toast.success("Strategy deleted.");
      router.refresh();
    });
  }

  return (
    <div className={cn("lab-sheet lab-card", featured && "dark lab-feature")} data-archived={isArchived}>
      {featured && (
        <>
          <svg aria-hidden="true" className="lab-contours" viewBox="0 0 540 340" fill="none">
            {Array.from({ length: 40 }, (_, i) => (
              <path
                key={i}
                d={`M -10 ${275 + i * 2} C 190 ${375 - i * 7}, 188 ${-44 + i * 12}, 330 ${121 + i * 4} S 502 ${180 - i * 6}, 580 ${-10 + i * 6}`}
                stroke={i === 15 ? "var(--highlight)" : "var(--primary)"}
                strokeWidth={i === 15 ? 2 : 1}
                opacity={i === 15 ? 1 : 0.42 + i * 0.012}
              />
            ))}
          </svg>
          <div className="lab-kicker">
            <span className="lab-dot" />
            Strategy focus
          </div>
        </>
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <Link
            href={`/strategy-lab/${strategy.id}`}
            className="lab-title block font-display text-lg font-semibold tracking-[-0.02em] hover:underline"
          >
            {strategy.name}
          </Link>
          <StrategyStatusBadge status={strategy.status} />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon-sm" aria-label="Strategy actions" />}
            disabled={isPending}
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem render={<Link href={`/strategy-lab/${strategy.id}`} />}>
              <Pencil />
              Open
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDuplicate}>
              <Copy />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setRenameOpen(true)}>
              <Pencil />
              Rename
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleArchiveToggle}>
              {isArchived ? <ArchiveRestore /> : <Archive />}
              {isArchived ? "Restore" : "Archive"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="lab-meta">
        <span>
          {strategy.models.length} {strategy.models.length === 1 ? "setup" : "setups"}
        </span>
        {strategy.frames.length > 0 && <span>{strategy.frames.join(" → ")}</span>}
      </div>
      {strategy.models.length > 0 && (
        <p className="text-sm line-clamp-2" title={strategy.models.join(" · ")}>
          {strategy.models.join(" · ")}
        </p>
      )}
      {strategy.description ? (
        <p className="line-clamp-2 text-sm text-muted-foreground">{strategy.description}</p>
      ) : (
        <Link
          href={`/strategy-lab/${strategy.id}?section=settings`}
          className="text-sm text-muted-foreground underline decoration-dashed decoration-muted-foreground/40 underline-offset-4 hover:text-foreground"
        >
          Add a one-line summary of when you trade this
        </Link>
      )}

      {strategy.applicableAssets.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {strategy.applicableAssets.slice(0, 6).map((asset) => (
            <span
              key={asset}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px]",
                TAG_STYLES[colorForName(asset)].chip,
              )}
            >
              <span className={cn("size-1.5 rounded-full", TAG_STYLES[colorForName(asset)].dot)} />
              <InstrumentLabel symbol={asset} />
            </span>
          ))}
          {strategy.applicableAssets.length > 6 && (
            <span className="px-1 py-0.5 text-[11px] text-muted-foreground">+{strategy.applicableAssets.length - 6}</span>
          )}
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
        <div className="lab-preview text-xs text-muted-foreground">
          <span>
            Version {strategy.version} · updated {formatDate(strategy.updatedAt)}
          </span>
          {!featured && (
            <span>
              {strategy.stats.totalTrades} trades ·{" "}
              {strategy.stats.averageRR == null ? "Average R unavailable" : strategy.stats.averageRR.toFixed(2) + "R average"}
            </span>
          )}
        </div>
        <Link
          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:brightness-110"
          href={`/strategy-lab/${strategy.id}`}
        >
          {featured ? "Open workspace" : "Open"} <ArrowUpRight size={15} />
        </Link>
      </div>

      <RenameStrategyDialog strategyId={strategy.id} currentName={strategy.name} open={renameOpen} onOpenChange={setRenameOpen} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this strategy?"
        description={`"${strategy.name}" and everything inside it will be removed. This can't be undone from here.`}
        confirmLabel="Delete"
        variant="destructive"
        isPending={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
