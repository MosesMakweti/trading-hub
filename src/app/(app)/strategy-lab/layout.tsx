import { MarketStatusCompact } from "@/components/brand/market-sessions";
import "@/components/strategy-lab/studio.css";

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="research-scroll">{children}</div>
      <footer className="research-status">
        <span>Strategy Lab</span>
        <MarketStatusCompact />
      </footer>
    </>
  );
}
