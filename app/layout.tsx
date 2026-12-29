import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import ChineseAudioPlayer from "@/components/ChineseAudioPlayer";
import DragonCursor from "@/components/DragonCursor";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";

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
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
        />
      </head>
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
