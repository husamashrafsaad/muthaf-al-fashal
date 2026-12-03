import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic } from "next/font/google";
import { SoundProvider } from "@/lib/sound";
import "./globals.css";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal"],
  variable: "--font-amiri",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://muthaf.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "متحف الفشل — أرشيف لتخليد المحاولات",
    template: "%s | متحف الفشل",
  },
  description:
    "ملاذ مضيء لتخليد المبادرات الاجتماعية، والمشاريع المحلية، ومسودات الروايات، والمقالات وحفظ أثرها في مدن العراق والعالم العربي.",
  openGraph: {
    type: "website",
    locale: "ar_IQ",
    title: "متحف الفشل — أرشيف لتخليد المحاولات",
    description:
      "ملاذ مضيء لتخليد المبادرات والمشاريع والأعمال الإبداعية، وحفظ أثر الجرأة التي وقفت وراءها.",
  },
};

export const viewport: Viewport = {
  themeColor: "#12294D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${amiri.variable} ${ibmPlexArabic.variable}`}
    >
      <body>
        <SoundProvider>
          <div className="gallery-daylight" aria-hidden="true" />
          <div className="paper-grain" aria-hidden="true" />
          {children}
        </SoundProvider>
      </body>
    </html>
  );
}
