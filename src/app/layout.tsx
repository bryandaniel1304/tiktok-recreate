import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ArusProvider } from "@/lib/store";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARUS — TikTok, dialirkan ulang.",
  description:
    "ARUS adalah rekreasi TikTok yang lebih jujur: feed video pendek dengan 3 mode, panel “Kenapa ini?”, jeda sehat tiap 6 video, tantangan kreator, dan data yang bisa kamu ekspor. Demo edukasi, bukan afiliasi TikTok.",
  applicationName: "ARUS",
  keywords: ["TikTok recreate", "ARUS", "short video", "feed transparan", "demo edukasi", "Next.js"],
  openGraph: {
    title: "ARUS — Bukan cuma scroll.",
    description: "TikTok, dialirkan ulang. Feed yang ikut kamu: 3 mode, alasan terbuka, dan hak untuk berhenti.",
    type: "website",
    locale: "id_ID",
  },
};

export const viewport: Viewport = {
  themeColor: "#04100f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>
        <ArusProvider>{children}</ArusProvider>
      </body>
    </html>
  );
}
