import { MarketStatusCompact } from "@/components/brand/market-sessions";
import "./research.css";
export function ResearchShell({
  children,
  replay = false,
}: {
  children: React.ReactNode;
  replay?: boolean;
}) {
  return (
    <>
      <div className={replay ? "bt-replay" : "bt-scroll"}>{children}</div>
      <footer className="bt-status">
        <span>Simulation · {replay ? "Replay" : "Backtesting"}</span>
        <MarketStatusCompact />
      </footer>
    </>
  );
}
