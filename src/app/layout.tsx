
import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KİTAP DÜNYASI | Sınırsız Edebiyat",
  description:
    "Kitapları keşfet, oku, favorilerine ekle ve kaldığın yerden devam et.",
  applicationName: "KİTAP DÜNYASI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Kitap Dünyası",
    statusBarStyle: "black-translucent"
  }
};

export const viewport: Viewport = {
  themeColor: "#090909",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
