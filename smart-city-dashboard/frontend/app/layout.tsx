import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css"; // Наш импорт для карты

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Smart City Almaty",
  description: "AI Powered Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="dark">
      <body className={inter.className} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
