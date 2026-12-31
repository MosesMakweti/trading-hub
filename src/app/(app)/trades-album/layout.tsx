import { MarketStatusCompact } from "@/components/brand/market-sessions";
import { PrivacyModeProvider } from "@/components/dashboard/privacy-mode";
import "@/components/journal/trade-surfaces.css";
import "@/components/trades-album/album.css";

export default function AlbumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivacyModeProvider>
      <div className="archive-scroll">{children}</div>
      <footer className="archive-status">
        <span>Trades Album</span>
        <MarketStatusCompact />
      </footer>
    </PrivacyModeProvider>
  );
}
