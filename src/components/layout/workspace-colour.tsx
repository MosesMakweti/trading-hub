"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { colourTokens } from "@/lib/workspace-colour";

const ColourContext = createContext<{
  owner: string;
  colour: string;
  apply: (colour: string) => void;
} | null>(null);

export function useColour() {
  const value = useContext(ColourContext);
  if (!value) throw new Error("Missing workspace");
  return value;
}

// Render in the initial server response. Root tokens also reach portalled menus.
export function ColourStyle({ colour }: { colour: string }) {
  const { base, accent } = colourTokens(colour);
  return <style>{`html.dark:root{--chosen:${base};--emphasis:${accent}}`}</style>;
}

export function WorkspaceColour({ owner, saved, children }: {
  owner: string; saved: string; children: ReactNode;
}) {
  const [current, setCurrent] = useState({ saved, colour: saved });
  if (saved !== current.saved) setCurrent({ saved, colour: saved });
  const router = useRouter();
  useEffect(() => {
    if (!window.BroadcastChannel) return;
    const channel = new BroadcastChannel("workspace-colour");
    channel.onmessage = event => { if (event.data === owner) router.refresh(); };
    return () => channel.close();
  }, [owner, router]);

  function apply(colour: string) {
    setCurrent({ saved, colour });
    if (window.BroadcastChannel) {
      const channel = new BroadcastChannel("workspace-colour");
      channel.postMessage(owner);
      channel.close();
    }
    router.refresh();
  }

  return (
    <ColourContext.Provider value={{ owner, colour: current.colour, apply }}>
      <ColourStyle colour={current.colour} />
      {children}
    </ColourContext.Provider>
  );
}
