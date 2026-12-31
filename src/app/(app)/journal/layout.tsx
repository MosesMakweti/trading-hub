import { MarketStatusCompact } from "@/components/brand/market-sessions";
import "@/components/journal/archive.css";
import "@/components/journal/trade-surfaces.css";

export default function JournalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="journal-scroll">{children}</div>
      <footer className="journal-status">
        <span>Journal</span>
        <MarketStatusCompact />
      </footer>
    </>
  );
}
