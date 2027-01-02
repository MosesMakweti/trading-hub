"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const CommandDialogs = dynamic(() => import("./command-dialogs"));

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

export function CommandCenter() {
  const [loaded, setLoaded] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setLoaded(true);
        setSearchOpen((o) => !o);
        return;
      }
      if (e.key === "?" && !isTypingTarget(e.target)) {
        e.preventDefault();
        setLoaded(true);
        setHelpOpen((o) => !o);
      }
    }
    function onOpenSearch() {
      setLoaded(true);
      setSearchOpen(true);
    }
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-search", onOpenSearch);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-search", onOpenSearch);
    };
  }, []);

  // Keep dialog state (including the search term) across subsequent opens.
  return loaded ? (
    <CommandDialogs
      searchOpen={searchOpen}
      helpOpen={helpOpen}
      setSearchOpen={setSearchOpen}
      setHelpOpen={setHelpOpen}
    />
  ) : null;
}
