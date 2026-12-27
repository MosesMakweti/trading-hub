"use client";

import { InstrumentGlyph, InstrumentLabel } from "@/components/brand/instrument-glyph";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { X, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AnalyticsFilterOptions } from "@/server/services/analytics.service";
import type { CanonicalFilterOptionsDTO } from "@/server/services/analytics-canonical.service";

const ALL = "__all__";

// URL param key for each filter dimension.
const PARAMS = [
  "strategy",
  "entryModel",
  "asset",
  "direction",
  "session",
  "account",
  "winLoss",
  "status",
  // Stage 10 — additive filters for the canonical (R-primary) dataset.
  "setupType",
  "validationState",
  "behaviourLabel",
  "moodTag",
] as const;
type FilterParam = (typeof PARAMS)[number];

type Option = { value: string; label: string };

/**
 * Global Analytics filter bar. Each dimension is a URL search param, so filters
 * are shareable and each report keeps its existing server-side scope
 * (getAnalyticsData applies them). Date range stays in the separate DateRangeFilter.
 */
export function AnalyticsFilterBar({
  options,
  canonicalOptions,
}: {
  options: AnalyticsFilterOptions;
  /** Stage 10 — Setup Type / behaviour label / mood tag options, additive to
   *  the existing filter dimensions above (undefined = hide those selects,
   *  so any other caller of this bar is unaffected). */
  canonicalOptions?: CanonicalFilterOptionsDTO;
}) {
  const [expanded, toggle] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setFilter(param: FilterParam, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value == null) params.delete(param);
    else params.set(param, value);
    start(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function clearAll() {
    const params = new URLSearchParams(searchParams.toString());
    for (const p of PARAMS) params.delete(p);
    start(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  const strategyOpts: Option[] = options.strategies.map((s) => ({ value: s.id, label: s.name }));
  const accountOpts: Option[] = options.accounts.map((a) => ({ value: a.id, label: a.name }));
  const selfOpts = (xs: string[]): Option[] => xs.map((x) => ({ value: x, label: x }));

  const activeCount = PARAMS.filter((p) => searchParams.get(p)).length;

  return (
    <div className="report-filters" aria-busy={pending}>
      <button
        className="report-toggle"
        aria-controls="report-fields"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <SlidersHorizontal size={16} />
        {pending ? "Updating…" : activeCount ? "Filters · " + activeCount : "Filters"}
      </button>
      {PARAMS.map((key) => {
        const value = searchParams.get(key);
        if (!value) return null;
        const label = {
          strategy: "Strategy",
          entryModel: "Entry",
          asset: "Asset",
          direction: "Direction",
          session: "Session",
          account: "Account",
          winLoss: "Result",
          status: "Status",
          setupType: "Setup",
          validationState: "Validation",
          behaviourLabel: "Behaviour",
          moodTag: "Mood",
        }[key];
        const scope = ["account", "status", "entryModel", "winLoss"].includes(key)
          ? "Account only"
          : ["setupType", "behaviourLabel", "validationState", "moodTag"].includes(key)
            ? "R only"
            : "";
        const name =
          (key === "account" ? accountOpts : key === "strategy" ? strategyOpts : []).find((x) => x.value === value)
            ?.label ?? value;
        return (
          <button
            className="report-chip"
            key={key}
            aria-label={"Remove " + label + " " + name}
            onClick={() => setFilter(key, null)}
          >
            {label} · {name}
            {scope && " · " + scope}
            <X size={13} />
          </button>
        );
      })}
      {activeCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          Clear all
        </Button>
      )}
      <div id="report-fields" hidden={!expanded}>
        <p>
          Strategy, asset, direction and session apply to both samples. Account filters select matching allocations.
          Dollar results always use Performance Account P&amp;L.
        </p>
        <div className="report-options">
          {strategyOpts.length > 0 && (
            <FilterSelect
              param="strategy"
              label="Strategy"
              options={strategyOpts}
              value={searchParams.get("strategy")}
              onChange={setFilter}
            />
          )}
          {options.entryModels.length > 0 && (
            <FilterSelect
              param="entryModel"
              label="Entry Model"
              options={selfOpts(options.entryModels)}
              value={searchParams.get("entryModel")}
              onChange={setFilter}
            />
          )}
          {options.assets.length > 0 && (
            <FilterSelect
              param="asset"
              label="Asset"
              options={selfOpts(options.assets)}
              value={searchParams.get("asset")}
              onChange={setFilter}
            />
          )}
          <FilterSelect
            param="direction"
            label="Direction"
            options={[
              { value: "LONG", label: "Long" },
              { value: "SHORT", label: "Short" },
            ]}
            value={searchParams.get("direction")}
            onChange={setFilter}
          />
          {options.sessions.length > 0 && (
            <FilterSelect
              param="session"
              label="Session"
              options={selfOpts(options.sessions)}
              value={searchParams.get("session")}
              onChange={setFilter}
            />
          )}
          {accountOpts.length > 0 && (
            <FilterSelect
              param="account"
              label="Account"
              options={accountOpts}
              value={searchParams.get("account")}
              onChange={setFilter}
            />
          )}
          <FilterSelect
            param="winLoss"
            label="Result"
            options={[
              { value: "win", label: "Winners" },
              { value: "loss", label: "Losers" },
            ]}
            value={searchParams.get("winLoss")}
            onChange={setFilter}
          />
          <FilterSelect
            param="status"
            label="Status"
            options={[
              { value: "OPEN", label: "Open" },
              { value: "CLOSED", label: "Closed" },
              { value: "REVIEWED", label: "Reviewed" },
            ]}
            value={searchParams.get("status")}
            onChange={setFilter}
          />

          {canonicalOptions && canonicalOptions.setupTypes.length > 0 && (
            <FilterSelect
              param="setupType"
              label="Setup Type"
              options={selfOpts(canonicalOptions.setupTypes)}
              value={searchParams.get("setupType")}
              onChange={setFilter}
            />
          )}
          {canonicalOptions && (
            <FilterSelect
              param="validationState"
              label="Validation"
              options={[
                { value: "VALIDATED", label: "Validated" },
                { value: "OVERRIDDEN", label: "Overridden" },
                { value: "NOT_VALIDATED", label: "Not validated" },
              ]}
              value={searchParams.get("validationState")}
              onChange={setFilter}
            />
          )}
          {canonicalOptions && canonicalOptions.behaviourLabels.length > 0 && (
            <FilterSelect
              param="behaviourLabel"
              label="Behaviour"
              options={selfOpts(canonicalOptions.behaviourLabels)}
              value={searchParams.get("behaviourLabel")}
              onChange={setFilter}
            />
          )}
          {canonicalOptions && canonicalOptions.moodTags.length > 0 && (
            <FilterSelect
              param="moodTag"
              label="Mood"
              options={selfOpts(canonicalOptions.moodTags)}
              value={searchParams.get("moodTag")}
              onChange={setFilter}
            />
          )}
        </div>
        <p>
          Account only · Entry model, account, result and status. R reports only · Setup, validation, behaviour and
          mood. Opportunities, missed events, rule averages and firm reports use dates only. Improvement follows review
          periods.
        </p>
      </div>
    </div>
  );
}

function FilterSelect({
  param,
  label,
  options,
  value,
  onChange,
}: {
  param: FilterParam;
  label: string;
  options: Option[];
  value: string | null;
  onChange: (param: FilterParam, value: string | null) => void;
}) {
  const current = value ?? ALL;
  const items = [{ value: ALL, label: `All ${label}` }, ...options];
  return (
    <Select items={items} value={current} onValueChange={(v) => onChange(param, v === ALL ? null : v)}>
      <SelectTrigger
        title={label}
        className={value ? "h-8 border-primary/50 text-xs" : "h-8 text-xs text-muted-foreground"}
        aria-label={label}
      >
        {param === "asset" && value && <InstrumentGlyph size="xs" symbol={value} />}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {param === "asset" && o.value !== ALL ? <InstrumentLabel symbol={o.value} /> : o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
