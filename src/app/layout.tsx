import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
};

export const metadata: Metadata = {
  title: "Scarcity — Daily Word Puzzle",
  description:
    "A fresh daily word puzzle. Use every letter in the pool to form words — nothing left behind. Discover hidden seed words for bonus points. Free to play.",
  keywords: ["word game", "daily puzzle", "word puzzle", "scarcity game", "letter game", "word challenge"],
  openGraph: {
    title: "Scarcity — Daily Word Puzzle",
    description: "Use every letter. Leave nothing behind. A daily word puzzle with hidden bonus words.",
    type: "website",
    siteName: "Scarcity",
  },
  twitter: {
    card: "summary",
    title: "Scarcity — Daily Word Puzzle",
    description: "Use every letter. Leave nothing behind. Play free every day.",
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Scarcity",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col overflow-hidden">{children}</body>
    </html>
  );
}
