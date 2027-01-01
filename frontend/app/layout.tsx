import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Geist_Pixel,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";

// Everything is weight 400. Sizes are in globals.css.
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: "400",
});

// Labels, such as polaroid captions.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: "400",
});

// Titles on the calendar's sticky notes, which are far down the page.
const geistPixel = Geist_Pixel({
  variable: "--font-geist-pixel",
  subsets: ["latin"],
  weight: "400",
  preload: false,
  adjustFontFallback: false, // Next.js has no measurements for this font.
});

export const metadata: Metadata = {
  title: "OU SASE",
  description: "Society of Asian Scientists and Engineers at OU",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${geist.variable} ${geistMono.variable} ${geistPixel.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
