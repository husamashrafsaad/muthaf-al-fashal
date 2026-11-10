import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "The Museum of Failure — Le Musée de l'Audace Sublime",
  description: "A grande, high-society virtual gallery celebrating humanity's most audacious misfires, over-engineered follies, and noble catastrophes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable} dark`}>
      <body className="min-h-screen bg-[#08080a] text-stone-200 antialiased selection:bg-amber-900/50 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
