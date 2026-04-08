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

export const metadata: Metadata = {
  title: "TandartsBanen — Swipe je droompraktijk",
  description:
    "Swipe door 750+ tandarts vacatures in Nederland. Filter op locatie, specialisme en salaris. Mobiel-first, snel en gratis.",
  keywords:
    "tandarts vacature, tandarts baan, tandarts werk, swipe vacatures, Nederland, mondzorg",
  openGraph: {
    title: "TandartsBanen — Swipe je droompraktijk",
    description: "Swipe door tandarts vacatures. Mobiel-first, snel en gratis.",
    type: "website",
    locale: "nl_NL",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TandartsBanen",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="nl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden font-sans">{children}</body>
    </html>
  );
}
