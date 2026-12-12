
import type { Metadata, Viewport } from "next";
import PWARegister from "./components/PWARegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "KİTAP DÜNYASI | Sınırsız Edebiyat",
  description: "Kitapları keşfet, oku, çevir ve kişisel kitaplığını oluştur.",
  applicationName: "KİTAP DÜNYASI",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Kitap Dünyası",
    statusBarStyle: "black-translucent"
  },
  robots: {
    index: true,
    follow: true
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
      <body>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
