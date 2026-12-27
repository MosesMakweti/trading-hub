import type { Metadata } from "next";
import localFont from "next/font/local";

import { Providers } from "@/components/providers";

import "./globals.css";
import "./structure.css";

const geistSans = localFont({
  src: "./fonts/geist.woff2",
  weight: "100 900",
  variable: "--font-geist-sans",
});

// Type system (DESIGN.md §Typography): Space Grotesk for display headings and
// hero figures, Geist for interface text, JetBrains Mono only for prices,
// times and symbols (clear zero, tabular digits).
const displayFont = localFont({
  src: "./fonts/spacegrotesk.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
});

const monoFont = localFont({
  src: "./fonts/jetbrainsmono.woff2",
  weight: "400 800",
  variable: "--font-code",
});

export const metadata: Metadata = {
  title: {
    default: "Traditorium",
    template: "%s · Traditorium",
  },
  description:
    "Traditorium — the operating environment for traders. Plan, journal, and analyze every trade in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${displayFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
