import type { Metadata } from "next";
import { Cormorant_Garamond, Syne, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const syne = Syne({
  variable: "--font-deco",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "MUSEUM OF FAILURE — Archive of Unfinished Attempts",
  description:
    "An archival catalog of unfinished works, miscalculated architectures, and quiet departures.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${syne.variable} ${plexMono.variable} scroll-smooth`}
    >
      <body className="bg-[#F4F1EA] text-[#121210] antialiased selection:bg-[#121210] selection:text-[#F4F1EA]">
        {children}
      </body>
    </html>
  );
}
