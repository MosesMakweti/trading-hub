"use client";

import { useState } from "react";
import { Check, Palette } from "lucide-react";
import { saveColour } from "@/actions/background.actions";
import { ColourStyle, useColour } from "@/components/layout/workspace-colour";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { palette, hexColour } from "@/lib/workspace-colour";

function nameOf(hex: string) {
  return Object.entries(palette).find(([, colour]) => colour === hex)?.[0] ?? hex;
}

export function Appearance() {
  const { owner, colour, apply } = useColour();
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = hexColour(draft ?? colour);
  const changed = selected !== colour;
  function preview(value: string) {
    setDraft(value);
    setMessage("");
  }
  async function save() {
    if (!selected || busy || !changed) return;
    setBusy(true);
    try {
      if (!await saveColour(owner, colour, selected)) throw new Error();
      apply(selected);
      setDraft(null);
      setMessage("Colour saved.");
    } catch {
      setDraft(null);
      setMessage("Save not confirmed. Refresh to check your saved colour.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section id="appearance" className="glass panel space-y-4" aria-labelledby="appearance-title">
      {changed && selected && <ColourStyle colour={selected} />}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="appearance-title">Appearance</h2>
        <span className="inline-flex items-center gap-2 text-xs font-semibold">
          <span className="size-3 rounded-full border border-white/30" style={{ backgroundColor: colour }} />
          Active · {nameOf(colour)}
        </span>
      </div>
      <fieldset className="min-w-0 space-y-3" disabled={busy}>
        <legend className="flex items-center gap-2 text-sm font-semibold">
          <Palette size={16} className="text-primary" /> Theme colour
        </legend>
        <div className="colour-grid">
          {Object.entries(palette).map(([name, hex]) => (
            <button key={name} type="button" aria-pressed={selected === hex}
              onClick={() => preview(hex)} className="colour-choice">
              <span style={{ backgroundColor: hex }}>{selected === hex && <Check size={17} strokeWidth={3} />}</span>
              {name}
            </button>
          ))}
        </div>
        <label htmlFor="custom-hex" className="block text-sm font-medium">Custom HEX</label>
        <div className="flex items-center gap-2">
          <input type="color" aria-label="Pick custom colour" className="size-11 shrink-0 cursor-pointer rounded-lg"
            value={selected ?? colour} onChange={e => preview(e.target.value.toUpperCase())} />
          <Input id="custom-hex" value={draft ?? colour} spellCheck={false} maxLength={7}
            aria-invalid={!selected} aria-describedby="colour-feedback" onChange={e => preview(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" onClick={save} disabled={!changed || !selected}>{busy ? "Saving…" : "Save colour"}</Button>
          {changed && <Button type="button" variant="outline" onClick={() => { setDraft(null); setMessage(""); }}>Cancel</Button>}
        </div>
      </fieldset>
      <p id="colour-feedback" role="status" className="text-xs text-muted-foreground">
        {!selected ? "Use # followed by six hexadecimal digits." : message || (changed ? "Preview · " + nameOf(selected) : "Neutral is the default. Profit, loss and warning colours stay fixed.")}
      </p>
    </section>
  );
}
