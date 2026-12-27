"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ImageLightbox } from "@/components/media/image-attachments";
import { tradeTags } from "@/domain/trades/album-archive";
import Link from "next/link";
import {
  BookOpenCheck,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Pause,
  Play,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateKeyShort } from "@/lib/date";
import { tradeTimeDisplay } from "@/domain/trades/display-facts";
import {
  formatRR,
  formatPerformancePnl,
} from "@/components/journal/workspace/workspace-ui";
import type { AlbumImageDTO, AlbumTradeDTO } from "@/types/trades-album";
import { InstrumentGlyph } from "@/components/brand/instrument-glyph";

export interface AlbumSlide {
  trade: AlbumTradeDTO;
  /** 0-based position of this trade within the current filtered+sorted list. */
  tradeIndex: number;
  image: AlbumImageDTO | null;
  /** 0-based position of this image within the trade's own screenshots. */
  imageIndex: number;
  /** How many screenshots this trade has (0 for the no-screenshot placeholder). */
  imageCount: number;
}

export function tradeResult(actualRR: number | null): {
  label: string;
  tone: "success" | "danger" | "muted";
} {
  if (actualRR == null) return { label: "Open", tone: "muted" };
  if (actualRR > 0) return { label: "Win", tone: "success" };
  if (actualRR < 0) return { label: "Loss", tone: "danger" };
  return { label: "Breakeven", tone: "muted" };
}

function Stat({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{children}</span>
    </div>
  );
}

export function AlbumStage({
  slide,
  totalSlides,
  totalTrades,
  isPlaying,
  onPrev,
  onNext,
  onTogglePlay,
  onSelect,
  onJump,
  onManage,
}: {
  slide: AlbumSlide;
  totalSlides: number;
  totalTrades: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onJump: (index: number) => void;
  onSelect: (offset: number) => void;
  onManage: () => void;
}) {
  const { trade, image } = slide;
  const workspaceHref = `/journal/${trade.dateKey}/trades/${trade.id}`;
  const result = tradeResult(trade.actualRR);
  const rrTone =
    trade.actualRR == null
      ? "text-muted-foreground"
      : trade.actualRR >= 0
        ? "text-success"
        : "text-danger";
  const pnlTone =
    trade.performancePnlNet == null
      ? "text-muted-foreground"
      : trade.performancePnlNet >= 0
        ? "text-success"
        : "text-danger";

  const viewer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(false);
  const [overlay, setOverlay] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const url = overlay && image?.previewUrl ? image.previewUrl : image?.url;
  const label =
    trade.assetSymbol +
    " · " +
    (image?.phaseLabel ?? "No screenshot") +
    " · " +
    trade.dateKey;
  const tags = tradeTags(trade);
  function stop() {
    if (isPlaying) onTogglePlay();
  }
  function togglePlayback() {
    setOverlay(false);
    onTogglePlay();
  }
  function move(next: boolean) {
    setOverlay(false);
    (next ? onNext : onPrev)();
  }
  return (
    <DialogContent
      ref={viewer}
      initialFocus={viewer}
      className="archive-view"
      onKeyDown={(e) => {
        if (zoom || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight");
        }
        if (e.key === " " && e.target === e.currentTarget) {
          e.preventDefault();
          togglePlayback();
        }
      }}
    >
      <div className="archive-controls">
        <DialogTitle>
          <InstrumentLabel symbol={trade.assetSymbol} /> · {image?.phaseLabel ?? "Trade"}{" "}
          {image?.timeframe}
        </DialogTitle>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous"
            onClick={() => move(false)}
            disabled={totalSlides < 2}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
            disabled={totalSlides < 2}
            onClick={togglePlayback}
          >
            {isPlaying ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next"
            onClick={() => move(true)}
            disabled={totalSlides < 2}
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="archive-stage">
        <div
          className="archive-canvas"
          onTouchStart={(e) => {
            drag.current =
              e.touches.length === 1
                ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
                : null;
          }}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0],
              start = drag.current;
            drag.current = null;
            if (!start || !t || e.touches.length) return;
            const dx = t.clientX - start.x;
            if (
              Math.abs(dx) > 60 &&
              Math.abs(dx) > 2 * Math.abs(t.clientY - start.y)
            )
              move(dx < 0);
          }}
        >
          {image && url ? (
            <button
              key={url}
              aria-label="Zoom screenshot"
              onClick={() => {
                stop();
                setZoom(true);
              }}
            >
              <ArchiveImage src={url} alt={label} eager />
            </button>
          ) : (
            <div className="text-center">
              <ImageOff className="mx-auto mb-2" />
              No screenshot attached
            </div>
          )}
        </div>
        <div className="archive-film">
          <span>
            Trade {slide.tradeIndex + 1} / {totalTrades}
          </span>
          {trade.images.map((img, i) => (
            <button
              key={img.id}
              aria-pressed={slide.imageIndex === i}
              onClick={() => {
                stop();
                setOverlay(false);
                onSelect(i - slide.imageIndex);
              }}
            >
              {img.phaseLabel} {i + 1}
            </button>
          ))}
          {image?.previewUrl && (
            <button
              aria-pressed={overlay}
              onClick={() => {
                stop();
                setOverlay(!overlay);
              }}
            >
              {overlay ? "Original" : "Annotations"}
            </button>
          )}
          {image && (
            <button
              aria-label="Full size"
              onClick={() => {
                stop();
                setZoom(true);
              }}
            >
              <ZoomIn size={17} />
            </button>
          )}
        </div>
      </div>
      <div className="archive-info">
        {totalTrades > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            {[-1, 1].map((step) => (
              <Button
                key={step}
                size="sm"
                variant="outline"
                onClick={() => {
                  stop();
                  setOverlay(false);
                  onJump((slide.tradeIndex + step + totalTrades) % totalTrades);
                }}
              >
                {step < 0 ? "← Previous trade" : "Next trade →"}
              </Button>
            ))}
          </div>
        )}
        {image?.caption && <p>{image.caption}</p>}
        <div className="archive-stats">
          <Stat label="Asset">
            <span className="inline-flex items-center gap-2">
              <InstrumentGlyph symbol={trade.assetSymbol} size="sm" />
              {trade.assetSymbol}
            </span>
          </Stat>
          <Stat label="Direction">
            <Badge variant={trade.direction === "LONG" ? "success" : "danger"}>
              {trade.direction === "LONG" ? "Long" : "Short"}
            </Badge>
          </Stat>
          <Stat label="P&L">
            <span className={cn("tabular-nums", pnlTone)}>
              {formatPerformancePnl(trade.performancePnlNet)}
            </span>
          </Stat>
          <Stat label="R-Multiple">
            <span className={cn("tabular-nums", rrTone)}>
              {trade.actualRR == null ? "—" : formatRR(trade.actualRR)}
            </span>
          </Stat>
          <Stat label="Result">
            <Badge
              variant={result.tone === "muted" ? "secondary" : result.tone}
            >
              {result.label}
            </Badge>
          </Stat>
          <Stat label="Strategy">{trade.strategyName ?? "—"}</Stat>
          <Stat label="Adherence">
            {trade.adherencePercent != null
              ? `${Math.round(trade.adherencePercent)}%`
              : "—"}
          </Stat>
          <Stat label="Date / time">
            {formatDateKeyShort(trade.dateKey)} ·{" "}
            {(() => {
              const t = tradeTimeDisplay({
                executionMinutes: trade.executionMinutes,
                hasActualEntry: trade.actualEntry != null,
                hasLegacyResult:
                  trade.actualEntry == null && trade.actualRR != null,
              });
              return t.executed ? t.time : `${t.label} ${t.time}`;
            })()}
          </Stat>

          <Stat label="Entry">{trade.actualEntry ?? "—"}</Stat>
          <Stat label="Exit">{trade.actualExit ?? "—"}</Stat>
          <Stat label="Stop loss">{trade.actualStopLoss ?? "—"}</Stat>
          <Stat label="Planned target">{trade.plannedTarget ?? "—"}</Stat>
          <Stat label="Session">{trade.sessionName ?? "—"}</Stat>
          <Stat label="Setup">{trade.setupTypeName ?? "—"}</Stat>
        </div>
        {tags.length > 0 && <p>{tags.join(" · ")}</p>}
        {trade.preTradeNotes && (
          <p>
            <b>Trade idea</b> {trade.preTradeNotes}
          </p>
        )}
        {trade.marketContext && (
          <p>
            <b>Market context</b>
            {trade.marketContext}
          </p>
        )}
        {trade.executionNotes && (
          <p>
            <b>Execution notes</b>
            {trade.executionNotes}
          </p>
        )}
        <Link
          className="inline-flex text-sm underline underline-offset-4"
          href={`/edge?week=${trade.dateKey}`}
        >
          Review this week →
        </Link>
        {trade.postTradeReflection && (
          <p>
            <b>Reflection</b> {trade.postTradeReflection}
          </p>
        )}
        {trade.lessonsLearned && (
          <p>
            <b>Lessons</b> {trade.lessonsLearned}
          </p>
        )}
        <div className="flex gap-2 flex-wrap">
          <Button nativeButton={false} render={<Link href={workspaceHref} />}>
            <BookOpenCheck />
            Study This Trade
          </Button>
          {!trade.archived && (
            <Button variant="outline" onClick={onManage}>
              Manage images
            </Button>
          )}
        </div>
      </div>
      {image && url && (
        <Dialog open={zoom} onOpenChange={setZoom}>
          {zoom && <ImageLightbox item={{ ...image, url }} />}
        </Dialog>
      )}
    </DialogContent>
  );
}

export function ArchiveImage({
  src,
  alt,
  eager = false,
}: {
  src: string;
  alt: string;
  eager?: boolean;
}) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  return (
    <span className="archive-image" data-state={status}>
      {status === "error" ? (
        <span>
          <ImageOff size={18} />
          Image unavailable
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          alt={alt}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("error")}
        />
      )}
    </span>
  );
}
