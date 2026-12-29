import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import ChineseAudioPlayer from "@/components/ChineseAudioPlayer";
import DragonCursor from "@/components/DragonCursor";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal"],
  variable: "--font-serif",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Songxia — Model Lipat Putih Bulan",
  description:
    "Meja mahjong otomatis lipat premium dengan permukaan kain abu-abu arang, ubin putih gading, panel Kayu Pir Perak, dan pedestal roda pengunci hitam matte.",
};

export const viewport: Viewport = {
  themeColor: "#fbfbfd",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="bg-[#fbfbfd] font-sans text-[#1d1d1f] antialiased">
        <SmoothScrollProvider>
          <CartProvider>{children}</CartProvider>
          <ChineseAudioPlayer />
          <DragonCursor />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
