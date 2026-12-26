"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";
import {
  FileText,
  ImageOff,
  ImagePlus,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
  XIcon,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { deleteMediaAction, loadMediaAction } from "@/actions/media.actions";
import { ACCEPTED_DOCUMENT_MIME, ACCEPTED_IMAGE_MIME } from "@/lib/media-constants";
import type { MediaItemDTO } from "@/server/services/media.service";
import type { MediaOwnerType } from "@prisma/client";

const DEFAULT_MAX = 12;
const DEFAULT_TIMEFRAMES = ["Monthly", "Weekly", "Daily", "4H", "1H", "15M", "5M", "1M"];
const isPdf = (mimeType: string) => mimeType === "application/pdf";
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;
const DOUBLE_CLICK_ZOOM = 2.5;

interface Point {
  x: number;
  y: number;
}

/**
 * ImageAttachments — the universal, reusable image uploader for Traditorium. Drop it
 * anywhere with `ownerType` + `ownerId` (and an optional `category`) and it manages
 * the whole lifecycle: click-to-upload AND drag-and-drop, live progress, compact
 * glass thumbnails, full-size zoom, and delete. It self-fetches its list on mount
 * (so wiring is a one-liner), or accepts `initial`/`uploadsEnabled` to skip the
 * fetch when the server already has the data. Uploads POST straight to the
 * app's own /api/media/upload route (local filesystem backend), which enforces
 * auth, ownership, and server-side MIME/size validation before any file is saved.
 */
/**
 * Paste routing. Several galleries can share a page, so a pasted image goes to
 * the one the trader last pointed at, focused or touched — or, when there is
 * only one on the page, to that one. A paste while typing in a text field
 * outside the gallery is left alone, so pasting into a note never uploads.
 */
let activePasteTarget: symbol | null = null;

function isEditable(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement;
}

/** Image files on the clipboard, named so a pasted screenshot isn't just "image.png". */
export function clipboardImageFiles(data: DataTransfer | null): File[] {
  if (!data) return [];
  const files: File[] = [];
  for (const item of Array.from(data.items ?? [])) {
    if (item.kind !== "file" || !item.type.startsWith("image/")) continue;
    const f = item.getAsFile();
    if (f) files.push(f);
  }
  if (files.length === 0) for (const f of Array.from(data.files ?? [])) if (f.type.startsWith("image/")) files.push(f);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  return files.map((f, i) => {
    const ext = f.type.split("/")[1]?.replace("jpeg", "jpg").replace("svg+xml", "svg") || "png";
    const generic = !f.name || /^image\.\w+$/i.test(f.name);
    return generic ? new File([f], `pasted-${stamp}${files.length > 1 ? `-${i + 1}` : ""}.${ext}`, { type: f.type }) : f;
  });
}

/** True when the clipboard carries text too (e.g. a copy from a document) —
 *  then a paste into a note is left to the editor, so no text is lost. */
function clipboardHasText(data: DataTransfer | null): boolean {
  return Boolean(data?.getData("text/plain").trim());
}

export function ImageAttachments({
  ownerType,
  ownerId,
  category,
  label,
  max = DEFAULT_MAX,
  disabled = false,
  initial,
  uploadsEnabled: uploadsEnabledProp,
  onMediaChange,
  onBusyChange,
  className,
  acceptDocuments = false,
  requireTimeframe = false,
  timeframeOptions = DEFAULT_TIMEFRAMES,
  compact = false,
  pasteZoneRef,
  fixedTimeframe,
  layout = "grid",
  prominent = false,
  dropzoneTitle,
}: {
  ownerType: MediaOwnerType;
  ownerId: string;
  category?: string;
  label?: string;
  max?: number;
  /** Read-only (e.g. an archived day): thumbnails + zoom stay, upload/delete hide. */
  disabled?: boolean;
  initial?: MediaItemDTO[];
  uploadsEnabled?: boolean;
  onMediaChange?: () => void;
  onBusyChange?: (busy:boolean)=>void;
  className?: string;
  /** Accept PDFs alongside images (certificates/evidence). Default image-only. */
  acceptDocuments?: boolean;
  /** Chart-analysis screenshots (DAILY_ASSET_ANALYSIS): shows a timeframe
   *  picker above the dropzone and tags every upload in the next batch with
   *  it, plus a small badge on each thumbnail. */
  requireTimeframe?: boolean;
  timeframeOptions?: string[];
  /** A small "Add images" link instead of the dashed drop zone, and nothing
   *  at all in read-only mode while empty — for galleries tucked under notes. */
  compact?: boolean;
  /** An element (typically the note editor this gallery belongs to) where a
   *  pasted image — one without text alongside it — is uploaded here instead
   *  of reaching the editor. Pointing at or focusing it also routes plain
   *  page-level pastes to this gallery. */
  pasteZoneRef?: RefObject<HTMLElement | null>;
  /** Binds the gallery to one timeframe: only its images are listed, every
   *  upload is tagged with it, and the timeframe picker is hidden (the Plan's
   *  per-timeframe analysis workspaces). */
  fixedTimeframe?: string;
  /** "stack": full-width, aspect-preserving images (charts you read), instead
   *  of the thumbnail grid. */
  layout?: "grid" | "stack";
  /** A large, clearly-marked upload area (the Plan's timeframe workspaces),
   *  so it is obvious where chart screenshots go. */
  prominent?: boolean;
  /** Heading inside a prominent dropzone, e.g. "Add Daily chart screenshots". */
  dropzoneTitle?: string;
}) {
  const acceptedMime = acceptDocuments ? ACCEPTED_DOCUMENT_MIME : ACCEPTED_IMAGE_MIME;
  const acceptedSet = new Set<string>(acceptedMime);
  const [items, setItems] = useState<MediaItemDTO[]>(initial ?? []);
  const [uploadsEnabled, setUploadsEnabled] = useState(uploadsEnabledProp ?? true);
  const [loading, setLoading] = useState(initial === undefined);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [zoomed, setZoomed] = useState<MediaItemDTO | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MediaItemDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const pasteId = useRef(Symbol("image-attachments"));
  const pasteHandler = useRef<(files: File[]) => void>(() => {});
  const [timeframe, setTimeframe] = useState<string>(timeframeOptions[0] ?? "");

  // Self-fetch on mount unless the caller supplied `initial`.
  useEffect(() => {
    if (initial !== undefined) return;
    let active = true;
    void (async () => {
      const res = await loadMediaAction(ownerType, ownerId);
      if (!active) return;
      setUploadsEnabled(res.uploadsEnabled);
      setItems(
        res.items.filter((i) => (!category || i.category === category) && (!fixedTimeframe || i.timeframe === fixedTimeframe)),
      );
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [ownerType, ownerId, category, initial, fixedTimeframe]);

  const remaining = max - items.length;
  const canManage = uploadsEnabled && !disabled;
  const canUpload = canManage && remaining > 0 && !isUploading;

  /** POST the files to our own upload route, reporting progress via XHR. */
  function uploadFiles(files: File[]): Promise<MediaItemDTO[]> {
    return new Promise((resolve, reject) => {
      const form = new FormData();
      form.set("ownerType", ownerType);
      form.set("ownerId", ownerId);
      if (category) form.set("category", category);
      if (fixedTimeframe) form.set("timeframe", fixedTimeframe);
      else if (requireTimeframe && timeframe) form.set("timeframe", timeframe);
      for (const file of files) form.append("files", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/media/upload");
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve((JSON.parse(xhr.responseText).items ?? []) as MediaItemDTO[]);
          } catch {
            reject(new Error("Unexpected server response."));
          }
        } else {
          let message = "Upload failed.";
          try {
            message = JSON.parse(xhr.responseText).error ?? message;
          } catch {
            /* keep default */
          }
          reject(new Error(message));
        }
      };
      xhr.onerror = () => reject(new Error("Upload failed."));
      xhr.send(form);
    });
  }

  function beginUpload(files: File[]) {
    if (!canUpload) {
      if (canManage && remaining <= 0) toast.warning(`This gallery is full (max ${max}).`);
      return;
    }
    const accepted = files.filter((file) => acceptedSet.has(file.type));
    if (accepted.length === 0) {
      toast.error(acceptDocuments ? "Only image or PDF files can be uploaded." : "Only image files can be uploaded.");
      return;
    }
    if (accepted.length < files.length) {
      toast.warning(acceptDocuments ? "Skipped unsupported files." : "Skipped non-image files.");
    }
    const picked = accepted.slice(0, remaining);
    if (accepted.length > remaining) {
      toast.warning(`Only ${remaining} more file${remaining === 1 ? "" : "s"} allowed here.`);
    }
    if (picked.length === 0) return;

    setIsUploading(true);
    onBusyChange?.(true);
    setProgress(0);
    uploadFiles(picked)
      .then((created) => {
        const relevant = category ? created.filter((i) => i.category === category) : created;
        setItems((prev) => [...prev, ...relevant]);
        onMediaChange?.();
        toast.success(`File${picked.length === 1 ? "" : "s"} uploaded.`);
      })
      .catch((e: unknown) => {
        toast.error(e instanceof Error ? e.message : "Upload failed.");
      })
      .finally(() => {
        setIsUploading(false);
        onBusyChange?.(false);
        setProgress(0);
      });
  }

  // Paste (Ctrl/Cmd+V) — see activePasteTarget above. The handler ref keeps the
  // document listener stable while always calling the latest beginUpload.
  useEffect(() => {
    pasteHandler.current = (files) => beginUpload(files);
  });
  useEffect(() => {
    const id = pasteId.current;
    activePasteTarget ??= id;
    const onPaste = (e: ClipboardEvent) => {
      if (activePasteTarget !== id || e.defaultPrevented) return;
      if (isEditable(e.target) && !rootRef.current?.contains(e.target as Node)) return;
      const files = clipboardImageFiles(e.clipboardData);
      if (files.length === 0) return;
      e.preventDefault();
      pasteHandler.current(files);
    };
    document.addEventListener("paste", onPaste);
    return () => {
      document.removeEventListener("paste", onPaste);
      if (activePasteTarget === id) activePasteTarget = null;
    };
  }, []);
  const claimPaste = () => {
    activePasteTarget = pasteId.current;
  };

  // Paste zone: a capture listener on the zone runs before the editor inside
  // it sees the paste, so an image goes to this gallery and nowhere else.
  const canUploadRef = useRef(canUpload);
  useEffect(() => {
    canUploadRef.current = canUpload;
  });
  useEffect(() => {
    const zone = pasteZoneRef?.current;
    if (!zone) return;
    const onZonePaste = (e: ClipboardEvent) => {
      if (!canUploadRef.current || clipboardHasText(e.clipboardData)) return;
      const files = clipboardImageFiles(e.clipboardData);
      if (files.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      pasteHandler.current(files);
    };
    const claim = () => {
      activePasteTarget = pasteId.current;
    };
    zone.addEventListener("paste", onZonePaste, true);
    zone.addEventListener("pointerdown", claim);
    zone.addEventListener("focusin", claim);
    return () => {
      zone.removeEventListener("paste", onZonePaste, true);
      zone.removeEventListener("pointerdown", claim);
      zone.removeEventListener("focusin", claim);
    };
  }, [pasteZoneRef]);

  function onFilesPicked(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    beginUpload(Array.from(fileList));
    if (inputRef.current) inputRef.current.value = "";
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    if (!canUpload) return;
    beginUpload(Array.from(e.dataTransfer.files));
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    const result = await deleteMediaAction(pendingDelete.id);
    setIsDeleting(false);
    if (result.success) {
      setItems((prev) => prev.filter((i) => i.id !== pendingDelete.id));
      setPendingDelete(null);
      onMediaChange?.();
      toast.success("Image deleted.");
    } else {
      toast.error(result.error);
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn("space-y-2", className)}
      onPointerEnter={claimPaste}
      onPointerDown={claimPaste}
      onFocusCapture={claimPaste}
    >
      {label && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          {canManage && (
            <span className="text-xs text-muted-foreground/70 tabular-nums">
              {items.length}/{max}
            </span>
          )}
        </div>
      )}

      {/* Stack — full-width charts, natural aspect ratio, enlarge on click. */}
      {layout === "stack" && items.length > 0 && (
        <div className="space-y-3">
          {items.map((img) => (
            <figure key={img.id} className="group/img relative overflow-hidden rounded-xl border border-border/60 bg-muted/30">
              <button
                type="button"
                onClick={() => (isPdf(img.mimeType) ? window.open(img.url, "_blank", "noopener") : setZoomed(img))}
                className="block w-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={isPdf(img.mimeType) ? `Open ${img.fileName}` : `Enlarge ${img.fileName}`}
              >
                {isPdf(img.mimeType) ? (
                  <div className="flex h-24 items-center justify-center gap-2 text-sm text-muted-foreground">
                    <FileText className="size-5" />
                    {img.fileName}
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img.url} alt={img.fileName} loading="lazy" className="h-auto max-h-[80vh] w-full object-contain" />
                )}
              </button>
              {canManage && (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  aria-label={`Delete ${img.fileName}`}
                  className="absolute top-2 right-2 opacity-0 transition-opacity group-hover/img:opacity-100 focus-visible:opacity-100"
                  onClick={() => setPendingDelete(img)}
                >
                  <Trash2 />
                </Button>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* Thumbnail grid — compact, glass, responsive. */}
      {layout === "grid" && items.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((img) => (
            <div key={img.id} className="group/img relative">
              <button
                type="button"
                onClick={() => (isPdf(img.mimeType) ? window.open(img.url, "_blank", "noopener") : setZoomed(img))}
                className="glass block w-full overflow-hidden rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label={isPdf(img.mimeType) ? `Open ${img.fileName}` : `View ${img.fileName}`}
              >
                {isPdf(img.mimeType) ? (
                  <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 bg-muted/50 p-2 transition-transform group-hover/img:scale-[1.03]">
                    <FileText className="size-6 text-muted-foreground" />
                    <span className="line-clamp-2 w-full px-1 text-center text-[10px] text-muted-foreground">
                      {img.fileName}
                    </span>
                  </div>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.fileName}
                      className="aspect-video w-full object-cover transition-transform group-hover/img:scale-[1.03]"
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover/img:bg-black/30 group-hover/img:opacity-100">
                      <ZoomIn className="size-4 text-white" />
                    </span>
                  </>
                )}
              </button>
              {img.timeframe && (
                <span className="pointer-events-none absolute bottom-1 left-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  {img.timeframe}
                </span>
              )}
              {canManage && (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-xs"
                  aria-label={`Delete ${img.fileName}`}
                  className="absolute top-1 right-1 opacity-0 transition-opacity group-hover/img:opacity-100 focus-visible:opacity-100"
                  onClick={() => setPendingDelete(img)}
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Timeframe picker for chart-analysis screenshots — applies to the
          NEXT uploaded batch; already-uploaded images keep their own. */}
      {requireTimeframe && !fixedTimeframe && canManage && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Timeframe:</span>
          {timeframeOptions.map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              aria-pressed={timeframe === tf}
              className={cn(
                "rounded-md border px-2 py-0.5 text-xs transition-colors",
                timeframe === tf
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background/50 text-muted-foreground hover:text-foreground",
              )}
            >
              {tf}
            </button>
          ))}
        </div>
      )}

      {/* Drop zone / click-to-upload. */}
      {canManage && compact && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={acceptedMime.join(",")}
            multiple
            className="hidden"
            onChange={(e) => onFilesPicked(e.target.files)}
          />
          <button
            type="button"
            disabled={!canUpload}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (canUpload) setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={cn(
              "flex items-center gap-1 rounded-md px-1 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60",
              dragActive && "bg-accent/40 text-foreground ring-1 ring-primary/60",
            )}
          >
            {isUploading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span className="tabular-nums">Uploading… {progress}%</span>
              </>
            ) : remaining > 0 ? (
              <>
                <ImagePlus className="size-3.5" />
                {items.length > 0 ? "Add more" : "Add images"}
                <span className="text-muted-foreground/60">· or paste</span>
              </>
            ) : (
              <span>Limit reached ({max})</span>
            )}
          </button>
        </>
      )}
      {canManage && !compact && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={acceptedMime.join(",")}
            multiple
            className="hidden"
            onChange={(e) => onFilesPicked(e.target.files)}
          />
          <button
            type="button"
            disabled={!canUpload}
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (canUpload) setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            className={cn(
              "glass flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-4 text-center transition-colors",
              prominent && "gap-2 rounded-xl border-2 border-primary/35 bg-primary/[0.04] py-8 hover:border-primary/60 hover:bg-primary/[0.08] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              dragActive ? "border-primary/60 bg-accent/40" : !prominent && "border-border",
              !canUpload && "cursor-not-allowed opacity-60",
            )}
          >
            {isUploading ? (
              <>
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground tabular-nums">
                  Uploading… {progress}%
                </span>
                <span className="h-1 w-full max-w-[160px] overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </span>
              </>
            ) : remaining > 0 && prominent ? (
              <>
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/12 text-primary">
                  <ImagePlus className="size-5.5" />
                </span>
                <span className="text-sm font-semibold text-foreground">{dropzoneTitle ?? "Add chart screenshots"}</span>
                <span className="text-xs text-muted-foreground">
                  Drag and drop, paste with Ctrl/⌘ V, or <span className="font-medium text-primary">click to choose files</span>
                </span>
              </>
            ) : remaining > 0 ? (
              <>
                <UploadCloud className="size-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  Drop or paste {acceptDocuments ? "images or PDFs" : "images"}, or{" "}
                  <span className="text-primary">click to upload</span>
                </span>
                <span className="sr-only">You can also paste a copied image with Control or Command and V.</span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground">Limit reached ({max})</span>
            )}
          </button>
        </>
      )}

      {!loading && items.length === 0 && !canManage && !compact && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground/60 italic">
          <ImageOff className="size-3.5" />
          {uploadsEnabled ? "No images." : "Image hosting isn't configured."}
        </p>
      )}

      {/* Full-size, zoomable lightbox. Keyed by image id so switching images (or
          closing) remounts it — zoom/pan state resets for free, no effect needed. */}
      <Dialog open={zoomed != null} onOpenChange={(open) => !open && setZoomed(null)}>
        {zoomed && <ImageLightbox key={zoomed.id} item={zoomed} />}
      </Dialog>

      <ConfirmDialog
        open={pendingDelete != null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete image?"
        description="This permanently removes the image from this item and from storage."
        confirmLabel="Delete"
        variant="destructive"
        isPending={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

/**
 * Near-full-viewport, zoomable/pannable image preview. `scale` is the only
 * source of truth for "how zoomed in"; `pan` is a screen-pixel offset from
 * center. Both live purely as CSS transforms (no library) — mouse wheel and
 * double-click zoom anchored at the cursor, drag-to-pan once zoomed past 1x.
 */
export function ImageLightbox({ item }: { item: MediaItemDTO }) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<Point>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; startPan: Point } | null>(null);

  /** Zoom to `nextScale`, keeping the point under `anchor` (relative to the
   *  viewport's center) visually fixed. */
  function zoomTo(nextScale: number, anchor: Point) {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale));
    if (clamped === scale) return;
    if (clamped === MIN_ZOOM) {
      setScale(MIN_ZOOM);
      setPan({ x: 0, y: 0 });
      return;
    }
    const localX = (anchor.x - pan.x) / scale;
    const localY = (anchor.y - pan.y) / scale;
    setPan({ x: anchor.x - localX * clamped, y: anchor.y - localY * clamped });
    setScale(clamped);
  }

  function anchorFromEvent(e: { clientX: number; clientY: number; currentTarget: EventTarget }) {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return { x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2 };
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    e.preventDefault();
    const direction = e.deltaY < 0 ? 1 : -1;
    zoomTo(scale + direction * ZOOM_STEP, anchorFromEvent(e));
  }

  function handleDoubleClick(e: React.MouseEvent<HTMLDivElement>) {
    zoomTo(scale > MIN_ZOOM ? MIN_ZOOM : DOUBLE_CLICK_ZOOM, anchorFromEvent(e));
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (scale <= MIN_ZOOM) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, startPan: pan };
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const { startX, startY, startPan } = dragRef.current;
    setPan({ x: startPan.x + (e.clientX - startX), y: startPan.y + (e.clientY - startY) });
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
  }

  const zoomedIn = scale > MIN_ZOOM;

  return (
    <DialogContent
      showCloseButton={false}
      className="flex h-[92vh] max-h-[92vh] w-[96vw] max-w-[96vw] flex-col gap-0 overflow-hidden bg-popover/95 p-0 sm:max-w-[96vw]"
    >
      <DialogTitle className="sr-only">{item.fileName}</DialogTitle>
      <DialogDescription className="sr-only">
        Full-size view of the attachment. Scroll or double-click to zoom, drag to pan once zoomed.
      </DialogDescription>

      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3 py-2">
        <span className="truncate text-xs text-muted-foreground">{item.fileName}</span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom out"
            disabled={scale <= MIN_ZOOM}
            onClick={() => zoomTo(scale - ZOOM_STEP, { x: 0, y: 0 })}
          >
            <ZoomOut />
          </Button>
          <span className="w-10 text-center text-xs text-muted-foreground tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom in"
            disabled={scale >= MAX_ZOOM}
            onClick={() => zoomTo(scale + ZOOM_STEP, { x: 0, y: 0 })}
          >
            <ZoomIn />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Reset zoom"
            disabled={!zoomedIn}
            onClick={() => {
              setScale(MIN_ZOOM);
              setPan({ x: 0, y: 0 });
            }}
          >
            <RotateCcw />
          </Button>
          <DialogClose render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close" />}>
            <XIcon />
          </DialogClose>
        </div>
      </div>

      <div
        className="relative min-h-0 flex-1 touch-none overflow-hidden select-none"
        onWheel={handleWheel}
        onDoubleClick={handleDoubleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.url}
          alt={item.fileName}
          draggable={false}
          className={cn(
            "absolute top-1/2 left-1/2 max-h-full max-w-full object-contain",
            zoomedIn ? (isDragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
          )}
          style={{
            transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${scale})`,
            transition: isDragging ? "none" : "transform 150ms ease-out",
          }}
        />
      </div>
    </DialogContent>
  );
}
