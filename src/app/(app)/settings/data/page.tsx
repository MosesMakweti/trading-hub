import { Download, FileDown, FileJson, FileSpreadsheet } from "lucide-react";
import { ImportTradesForm } from "@/components/settings/import-trades-form";
import { PreferenceHeading } from "@/components/settings/preference-heading";

const formats = [
  { id: "json", label: "JSON", hint: "Trade records for re-import", icon: FileJson },
  { id: "csv", label: "CSV", hint: "Flat summary for analysis", icon: FileDown },
  { id: "xlsx", label: "Excel", hint: "Spreadsheet summary", icon: FileSpreadsheet },
];

export default function DataSettingsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PreferenceHeading
        title="Import & export"
        description="Export trades for analysis or import records from a previous JSON export."
      />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <section className="glass panel">
          <h2 className="mb-3">Export trade history</h2>
          <div className="divide-y divide-border">
            {formats.map(({ id, label, hint, icon: Icon }) => (
              <a
                key={id}
                href={`/api/export/trades?format=${id}`}
                className="group flex items-center gap-3 rounded-lg p-3 hover:bg-muted focus-visible:ring-2 motion-safe:transition-colors"
              >
                <Icon className="size-5 text-(--suite-accent)" />
                <span className="flex-1 text-sm font-semibold">
                  Export {label}
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>
                </span>
                <Download className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-y-0.5" />
              </a>
            ))}
          </div>
        </section>
        <section className="glass panel space-y-4">
          <h2>Import trades</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Choose a Traditorium JSON export. Import starts when you select the file. CSV and Excel summaries
            cannot be restored.
          </p>
          <ImportTradesForm />
          <p className="border-t border-border pt-4 text-xs text-muted-foreground">
            Matching dates, assets and times are skipped. Strategy links, screenshots and execution history are not restored. Performance P&L is calculated from executions.
          </p>
        </section>
      </div>
    </div>
  );
}
