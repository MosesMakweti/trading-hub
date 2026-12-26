"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";
import "./trade-finder.css";

export function useTradeFinder() {
  const [query, setQuery] = useState("");
  const [side, setSide] = useState("");
  const term = query.trim().toLowerCase();
  function matches(direction: string, text: string) {
    return (!side || side === direction) && text.toLowerCase().includes(term);
  }
  function controls(label: string, count: number, total: number) {
    return (
      <div className="trade-finder" role="search" aria-label={label}>
        <label>
          <Search size={15} aria-hidden />
          <input
            aria-label={label}
            placeholder="Find trade…"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="Trade direction" value={side} onChange={(e) => setSide(e.target.value)}>
          <option value="">All sides</option>
          <option value="LONG">Long</option>
          <option value="SHORT">Short</option>
        </select>
        <span role="status">
          {count} / {total}
        </span>
        {(side || query) && (
          <button
            type="button"
            aria-label="Clear trade filters"
            onClick={() => {
              setQuery("");
              setSide("");
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>
    );
  }
  return { matches, controls };
}
