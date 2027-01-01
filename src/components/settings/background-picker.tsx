"use client";

import Image from "next/image";
import { Check, ImagePlus, LoaderCircle, Upload } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveBackground } from "@/actions/background.actions";
import { Button } from "@/components/ui/button";
import { GlassSurface } from "@/components/ui/glass";
import { backgroundFormats, maxBackgroundBytes, officeImage, offices, type BackgroundPreference } from "@/lib/workspace-background";

export function BackgroundPicker({ initial }: { initial: BackgroundPreference }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(initial);
  const [saving, setPending] = useState(false);
  const [refreshing, refresh] = useTransition();
  const pending = saving || refreshing;
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  function choose(file?: File) {
    if (!file) return;
    setError("");
    setMessage("");
    setRemoving(false);
    if (!backgroundFormats.includes(file.type) || !file.size || file.size > maxBackgroundBytes) {
      setError("Choose a JPEG, PNG or WebP image up to 4 MB.");
      return;
    }
    setPreview({ file, url: URL.createObjectURL(file) });
  }

  async function save(action: string) {
    if (pending) return;
    setPending(true);
    setMessage("");
    setError("");
    const form = new FormData();
    form.set("revision", saved.revision);
    form.set("action", action);
    if (action === "upload" && preview) form.set("image", preview.file);
    try {
      const result = await saveBackground(form);
      if (!result.preference) {
        setError(result.error);
        return;
      }
      setSaved(result.preference);
      setMessage(result.preference.cleanupPending ? "" : action === "retry" ? "Cleanup complete." : "Background saved.");
      setPreview(undefined);
      setRemoving(false);
      refresh(() => router.refresh());
    } catch {
      setError("Save not confirmed. Refresh to check your background.");
    } finally {
      setPending(false);
    }
  }

  const custom = preview?.url ?? saved.customUrl;
  const tiles = offices.map(o => ({ ...o, src: officeImage(o.id, 480) }));
  return (
    <GlassSurface variant="elevated" className="office-panel panel space-y-4" aria-busy={pending}>
      <div>
        <h2 id="background-heading">Workspace background</h2>
        <p className="mt-1 text-sm text-muted-foreground">Choose a view for your workspace on every device.</p>
      </div>
      <input ref={input} disabled={pending} hidden type="file" accept={backgroundFormats.join(",")} aria-label="Personal background file"
        onChange={e => { choose(e.target.files?.[0]); e.target.value = ""; }} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-labelledby="background-heading">
        {[...tiles, { id: "custom", name: "Personal", src: custom }].map(tile => {
          const active = saved.selection === tile.id && !(tile.id === "custom" && preview);
          return (
            <button key={tile.id} type="button" className="office-choice" aria-pressed={tile.src ? active : undefined}
              disabled={pending || !saved.available || !!preview || removing || saved.cleanupPending}
              onClick={() => tile.src ? void save(tile.id) : input.current?.click()}>
              {tile.src ? (
                <>
                  <Image unoptimized fill src={tile.src} alt="" onError={() => {
                    if (tile.id === "custom") {
                      setPreview(undefined);
                      setError("Personal preview unavailable. Choose another image.");
                    }
                  }} />
                  <span>{tile.id === "custom" && preview ? "Preview" : tile.name}</span>
                  {active && <Check aria-hidden size={23} strokeWidth={3} />}
                </>
              ) : (
                <><ImagePlus aria-hidden size={22} />Upload image</>
              )}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className="mr-auto text-muted-foreground" role="status">
          {pending ? <span className="flex items-center gap-2"><LoaderCircle className="motion-safe:animate-spin" size={16} />Saving…</span>
            : !saved.available ? "Storage unavailable. Background changes are disabled."
            : saved.cleanupPending ? "Previous image cleanup incomplete. Retry before making another change."
            : removing ? "Remove your personal image from all devices?"
            : preview ? (saved.customUrl ? "Replace your saved image?" : "Use this personal image?")
            : message || "JPEG, PNG or WebP · Up to 4 MB"}
        </div>
        {saved.cleanupPending ? (
          <Button disabled={pending} onClick={() => save("retry")}>Retry cleanup</Button>
        ) : preview || removing ? (
          <>
            <Button disabled={pending} variant="outline" onClick={() => { setPreview(undefined); setRemoving(false); setError(""); }}>Cancel</Button>
            <Button disabled={pending} variant={removing ? "destructive" : "default"} onClick={() => save(removing ? "remove" : "upload")}>
              {removing ? "Remove image" : "Use image"}
            </Button>
          </>
        ) : saved.customUrl && (
          <>
            <Button variant="ghost" disabled={pending} onClick={() => setRemoving(true)}>Remove</Button>
            <Button variant="outline" disabled={pending} onClick={() => input.current?.click()}><Upload />Replace image</Button>
          </>
        )}
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
    </GlassSurface>
  );
}
