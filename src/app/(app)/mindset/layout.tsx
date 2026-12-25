import { MarketStatusCompact } from "@/components/brand/market-sessions";
import { PrivacyModeProvider } from "@/components/dashboard/privacy-mode";
import "@/components/mindset/workspace.css";

export default function MindsetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivacyModeProvider>
      <div className="mind-scroll">{children}</div>
      <footer className="mind-status">
        <span>Mindset</span>
        <MarketStatusCompact />
      </footer>
    </PrivacyModeProvider>
  );
}
