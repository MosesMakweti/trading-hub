import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Next 16 requires opting every serve quality into an allowlist (default
    // is [75] only).
    qualities: [75, 90],
  },
  // Extension private-beta ZIPs (public/downloads/, see
  // src/lib/extension-distribution.ts): always a file download, never
  // content-sniffed, kept out of search indexes.
  // Replay is no longer part of Edge Review (now the Weekly Trade Audit — see
  // docs/WEEKLY_TRADE_AUDIT.md §7); old links still land somewhere. A config
  // redirect (instead of a page calling redirect()) never renders a route, which
  // avoided a client router hooks error on direct loads.
  async redirects() {
    return [{ source: "/replay", destination: "/edge", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/downloads/:file*.zip",
        headers: [
          { key: "Content-Type", value: "application/zip" },
          { key: "Content-Disposition", value: "attachment" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Prop Firm statement imports round-trip the raw upload (base64) through
      // inspect -> preview -> confirm Server Actions. A 5MB file is ~6.7MB
      // base64 + JSON overhead; the default 1MB limit would reject it.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
