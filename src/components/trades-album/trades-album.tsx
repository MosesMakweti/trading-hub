"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Images, Play, ImagePlus, BookOpen, FolderOpen } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  PrivacyModeToggle,
  useDashboardPrivacy,
} from "@/components/dashboard/privacy-mode";
import { ImageAttachments } from "@/components/media/image-attachments";
import { AlbumFilterBar } from "./album-filter-bar";
import { AlbumStage, ArchiveImage, tradeResult } from "./album-stage";
import {
  EMPTY_TRADE_FILTERS,
  filterTrades,
  type TradeFilters,
} from "@/domain/trades/filter";
import { sortAlbumTrades, type AlbumSort } from "@/domain/trades/album-sort";
import {
  albumSlides,
  archiveOptions,
  archiveTrades,
  tradeTags,
} from "@/domain/trades/album-archive";
import type { AlbumTradeDTO } from "@/types/trades-album";
import { formatRR } from "@/components/journal/workspace/workspace-ui";

type Option = { id: string; label: string };
function choices(values: (string | null)[]) {
  return [...new Set(values.filter((s): s is string => !!s))].sort();
}
function journal(t: AlbumTradeDTO) {
  return `/journal/${t.dateKey}/trades/${t.id}`;
}

export function TradesAlbum({
  trades,
  uploadsEnabled,
  propFirmOptions,
  propFirmAccountOptions,
}: {
  trades: AlbumTradeDTO[];
  uploadsEnabled: boolean;
  propFirmOptions: Option[];
  propFirmAccountOptions: Option[];
}) {
  const privateMode = useDashboardPrivacy();
  const [filters, setFilters] = useState<TradeFilters>(EMPTY_TRADE_FILTERS);
  const [extra, setExtra] = useState(archiveOptions);
  const [sort, setSort] = useState<AlbumSort>("RECENT");
  const [view, setView] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [manage, setManage] = useState<string | null>(null);
  const options = useMemo(
    () => ({
      assets: choices(trades.map((t) => t.assetSymbol)),
      strategies: choices(trades.map((t) => t.strategyName)),
      sessions: choices(trades.map((t) => t.sessionName)),
      choices: {
        phase: ["Entry", "Exit", "Screenshot", "Missing"],
        setup: choices(trades.map((t) => t.setupTypeName)),
        tag: choices(trades.flatMap(tradeTags)),
        allocation: choices(
          trades.flatMap((t) => t.accounts.map((a) => a.name)),
        ),
      },
    }),
    [trades],
  );
  const sorted = useMemo(
    () =>
      sortAlbumTrades(
        archiveTrades(filterTrades(trades, filters), extra),
        sort,
      ),
    [trades, filters, extra, sort],
  );
  const slides = useMemo(() => albumSlides(sorted), [sorted]);
  const illustrated = slides.filter((s) => s.image && s.imageIndex === 0);
  const missing = slides.filter((s) => !s.image);
  const positions = new Map(
    slides.map((s, i) => [s.image?.id ?? s.trade.id, i]),
  );
  const current = view == null ? null : slides[view];
  function close() {
    setView(null);
    setPlaying(false);
  }
  function clear() {
    setExtra(archiveOptions);
    setFilters(EMPTY_TRADE_FILTERS);
    close();
  }
  function move(delta: number) {
    setView((i) =>
      i === null ? null : (i + delta + slides.length) % slides.length,
    );
  }
  useEffect(() => {
    if (!playing || slides.length < 2 || view === null) return;
    const timer = setInterval(
      () => setView((i) => (i === null ? null : (i + 1) % slides.length)),
      4500,
    );
    return () => clearInterval(timer);
  }, [playing, slides.length, view]);
  const count = slides.length - missing.length;
  return (
    <div className="archive">
      <div className="archive-head">
        <div>
          <h1>
            <Images />
            Trades Album
          </h1>
          {!privateMode && (
            <p aria-live="polite">
              {count} {count === 1 ? "image" : "images"} ·{" "}
              {sorted.length === trades.length
                ? trades.length
                : sorted.length + " of " + trades.length}{" "}
              {trades.length === 1 ? "trade" : "trades"}
            </p>
          )}
        </div>
        <div className="archive-actions">
          <PrivacyModeToggle />
          {!privateMode && (
            <>
              <Button
                nativeButton={false}
                render={<Link href="/journal" />}
                variant="outline"
              >
                <BookOpen />
                Journal
              </Button>
              {trades.length > 0 && (
                <Button
                  onClick={() =>
                    setManage(
                      sorted.find((t) => !t.archived)?.id ?? trades[0].id,
                    )
                  }
                >
                  <ImagePlus />
                  Add image
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {privateMode ? (
        <div className="archive-empty">
          Privacy mode is on. Use the eye icon to show your archive.
        </div>
      ) : !trades.length ? (
        <div className="archive-empty">
          <FolderOpen />
          <h2>Your first chart starts with a trade</h2>
          <p>
            Log a trade in Journal or Today, then attach your entry and exit
            screenshots here.
          </p>
          <Link href="/today">Open Today →</Link>
        </div>
      ) : (
        <>
          <AlbumFilterBar
            {...options}
            filters={filters}
            extra={extra}
            changeExtra={(patch) => {
              setExtra((prev) => ({ ...prev, ...patch }));
              close();
            }}
            onChange={(patch) => {
              setFilters((prev) => ({ ...prev, ...patch }));
              close();
            }}
            onSortChange={(s) => {
              setSort(s);
              close();
            }}
            sort={sort}
            onClear={clear}
            propFirmOptions={propFirmOptions}
            propFirmAccountOptions={propFirmAccountOptions}
          />
          {!sorted.length ? (
            <div className="archive-empty">
              <h2>No matching trades</h2>
              <Button onClick={clear}>Clear all filters</Button>
            </div>
          ) : (
            <>
              <div className="archive-section">
                <h2>{count ? "Chart archive" : "Trades awaiting images"}</h2>
                <Button
                  variant="outline"
                  onClick={() => {
                    setView(0);
                    setPlaying(slides.length > 1);
                  }}
                >
                  <Play />
                  {slides.length > 1 ? "Slideshow" : "Open viewer"}
                </Button>
              </div>
              {illustrated.length > 0 && (
                <div className="archive-grid" data-count={illustrated.length}>
                  {illustrated.map(({ trade: t, image }, i) => {
                    const result = tradeResult(t.actualRR);
                    return (
                      <article key={t.id} className="archive-card">
                        <button
                          className="archive-cover"
                          aria-label={`View ${t.assetSymbol} ${t.dateKey} ${image!.phaseLabel}`}
                          onClick={() => setView(positions.get(image!.id)!)}
                        >
                          <ArchiveImage
                            key={image!.id}
                            src={image!.url}
                            alt={
                              image!.caption ||
                              t.assetSymbol + " " + image!.phaseLabel
                            }
                            eager={i < 2}
                          />
                        </button>
                        <div className="archive-meta">
                          <Link href={journal(t)}><InstrumentLabel symbol={t.assetSymbol} /></Link>
                          <span>{t.direction}</span>
                          <strong data-tone={result.tone}>
                            {result.label}{" "}
                            {t.actualRR !== null && formatRR(t.actualRR)}
                          </strong>
                        </div>
                        <p>
                          {[
                            t.dateKey,
                            t.strategyName,
                            t.setupTypeName,
                            t.sessionName,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <div className="archive-strip">
                          {t.images.map((img, j) => (
                            <button
                              key={img.id}
                              onClick={() => setView(positions.get(img.id)!)}
                              aria-label={`Open ${t.assetSymbol} ${img.phaseLabel} ${j + 1}`}
                            >
                              {t.images.length > 1 && (
                                <ArchiveImage src={img.url} alt="" />
                              )}
                              {img.phaseLabel} {img.timeframe}
                            </button>
                          ))}
                          {!t.archived && (
                            <button
                              aria-label={`Manage ${t.assetSymbol} images`}
                              onClick={() => setManage(t.id)}
                            >
                              <ImagePlus size={17} />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
              {missing.length > 0 && (
                <section className="archive-missing glass">
                  <h2>No screenshots · {missing.length}</h2>
                  {missing.map(({ trade: t }) => (
                    <div key={t.id}>
                      <button onClick={() => setView(positions.get(t.id)!)}>
                        <b><InstrumentLabel symbol={t.assetSymbol} /></b> · {t.direction} · {t.dateKey}{" "}
                        {t.strategyName}
                      </button>
                      {t.archived ? (
                        <Link href={journal(t)}>Archived · Review</Link>
                      ) : (
                        <button onClick={() => setManage(t.id)}>
                          Add image
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
          <Dialog
            open={!!current}
            onOpenChange={(open) => {
              if (!open) close();
            }}
          >
            {current && (
              <AlbumStage
                slide={current}
                totalSlides={slides.length}
                totalTrades={sorted.length}
                isPlaying={playing}
                onPrev={() => move(-1)}
                onNext={() => move(1)}
                onSelect={move}
                onJump={(index) =>
                  setView(slides.findIndex((s) => s.tradeIndex === index))
                }
                onTogglePlay={() => setPlaying((v) => !v)}
                onManage={() => {
                  close();
                  setManage(current.trade.id);
                }}
              />
            )}
          </Dialog>
          {manage && (
            <Manager
              trades={trades}
              selected={manage}
              enabled={uploadsEnabled}
              change={setManage}
            />
          )}
        </>
      )}
    </div>
  );
}

function Manager({
  trades,
  selected,
  enabled,
  change,
}: {
  trades: AlbumTradeDTO[];
  selected: string;
  enabled: boolean;
  change: (v: string | null) => void;
}) {
  const router = useRouter();
  const t = trades.find((t) => t.id === selected);
  const [category, setCategory] = useState("BEFORE");
  const [busy, setBusy] = useState(false);
  if (!t) return null;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) change(null);
      }}
    >
      <DialogContent className="archive-manager max-h-[88dvh] overflow-y-auto sm:max-w-xl">
        <DialogTitle>Trade images</DialogTitle>
        <DialogDescription>
          Choose the trade and chart phase. To replace an image, upload the new
          file first and verify it before removing the old one.
        </DialogDescription>
        <label>
          Trade
          <select
            disabled={busy}
            value={selected}
            onChange={(e) => change(e.target.value)}
          >
            {trades.map((x) => (
              <option key={x.id} value={x.id}>
                {x.assetSymbol} · {x.dateKey} · {x.direction} · #{x.tradeNumber}
                {x.archived ? " · Archived" : ""}
              </option>
            ))}
          </select>
        </label>
        {t.archived ? (
          <p>Archived day · Images are read-only.</p>
        ) : !enabled ? (
          <p>
            Image storage is currently unavailable. Your trade is unchanged.
          </p>
        ) : (
          <>
            <div className="flex gap-2">
              {["BEFORE", "AFTER"].map((c) => (
                <Button
                  key={c}
                  disabled={busy}
                  variant={category === c ? "default" : "outline"}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c === "BEFORE" ? "Entry" : "Exit"}
                </Button>
              ))}
            </div>
            <ImageAttachments
              key={t.id + category}
              ownerType="TRADE"
              ownerId={t.id}
              initial={t.images.filter((x) => x.category === category)}
              uploadsEnabled={enabled}
              category={category}
              max={8}
              requireTimeframe={category === "AFTER"}
              label={
                category === "AFTER"
                  ? "After-trade images"
                  : "Before-trade images"
              }
              onBusyChange={setBusy}
              onMediaChange={() => router.refresh()}
            />
          </>
        )}
        <Link href={journal(t)}>Open trade and plan annotations →</Link>
      </DialogContent>
    </Dialog>
  );
}
