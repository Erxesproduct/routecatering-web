import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ToastBanner } from "@/components/ToastBanner";
import { MobileBottomNav } from "@/components/MobileBottomNav";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://routecatering-web.vercel.app"),
  title: {
    default: "Route Catering — Амт ба Үнэрийн Урлал · Катеринг, Канапе & Гэр Бүлийн Зоог",
    template: "%s · Route Catering Mongolia",
  },
  description:
    "Route Catering (routecatering.mn) — Розмаринтай хонины гуя, Mixed Meat Platter, Mini Beef Wellington, тансаг канапе зууш, салад, шөл болон гар аргаар жигнэсэн амттан. Маршал таун 109 · Утас 80303355.",
  openGraph: {
    title: "Route Catering — Амт ба Үнэрийн Урлал",
    description:
      "Хурал уулзалт, хүлээн авалт, төрсөн өдөр болон гэр бүлийн зоогт зориулсан 94 төрлийн шинэхэн бэлтгэсэн катеринг цэс.",
    images: ["/images/hero-feast.jpg"],
    locale: "mn_MN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="min-h-screen bg-[#FAF5EB] text-[#1B1613] antialiased selection:bg-[#C87D28]/25 selection:text-[#1E3128]">
        <StoreProvider>
          <Header />
          <main className="min-h-[70vh] pb-20 lg:pb-0">{children}</main>
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <ToastBanner />
          <MobileBottomNav />
        </StoreProvider>
      </body>
    </html>
  );
}
