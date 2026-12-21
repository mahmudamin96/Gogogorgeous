import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, Noto_Sans_Bengali } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Splash from "@/components/ui/Splash";
import Cursor from "@/components/ui/Cursor";
import Overlays from "@/components/ui/Overlays";
import WhatsAppChat from "@/components/ui/WhatsAppChat";
import Header from "@/components/ui/Header";
import Footer from "@/components/sections/Footer";

const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--font-bricolage", display: "swap" });
const sans = Figtree({ subsets: ["latin", "latin-ext"], variable: "--font-figtree", display: "swap" });
const taka = Noto_Sans_Bengali({ subsets: ["bengali"], weight: ["400", "600"], variable: "--font-taka", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Go Go Gorgeous | Authentic beauty in Bangladesh", template: "%s | Go Go Gorgeous" },
  description: "Genuine, imported makeup, skincare and fragrance, from drugstore favourites to luxury brands. Stores in Dhaka and Chittagong.",
};
export const viewport: Viewport = { themeColor: "#f8b5d1" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${taka.variable}`}>
      <body>
        <noscript><style>{`#splash{display:none}[style*="opacity:0"]{opacity:1!important;transform:none!important}`}</style></noscript>
        <StoreProvider>
          <Splash />
          <SmoothScroll />
          <Cursor />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppChat />
          <Overlays />
        </StoreProvider>
      </body>
    </html>
  );
}
