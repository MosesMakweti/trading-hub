import type { Metadata } from "next";
import localFont from "next/font/local";

import { Providers } from "@/components/providers";

import "./globals.css";
import "./structure.css";
import "./adaptive.css";

const manrope = localFont({
  src: "./fonts/manrope.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});

// Preserve monospace alignment for code and technical readouts.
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
      className={`${manrope.variable} ${monoFont.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
