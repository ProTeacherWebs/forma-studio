import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope, Newsreader } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-newsreader",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Forma Studio — Конструктор сайтов и мини-CMS",
  description:
    "Визуальный конструктор многостраничных сайтов с адаптивной вёрсткой, Chrome-блоками, WebP медиабиблиотекой, мини-CMS и экспортом в автономный ZIP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${plexMono.variable} ${newsreader.variable}`}
    >
      <body className="bg-[#0E0F11] text-[#F3F4F6] antialiased selection:bg-[#2563EB]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
