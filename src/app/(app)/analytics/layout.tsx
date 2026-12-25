import { MarketStatusCompact } from "@/components/brand/market-sessions";
import { PrivacyModeProvider } from "@/components/dashboard/privacy-mode";
import "@/components/analytics/reports.css";

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <PrivacyModeProvider>
      <div className="analysis-scroll">{children}</div>
      <footer className="analysis-status">
        <span>Analytics</span>
        <MarketStatusCompact />
      </footer>
    </PrivacyModeProvider>
  );
}
