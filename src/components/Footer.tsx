import React from "react";
import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { COURSE_META, getShopMeta } from "@/lib/catalog";

export function Footer() {
  const shop = getShopMeta();

  return (
    <footer className="bg-[#1E3128] text-[#F5F0E3]">
      {/* Warm Culinary Gold & Berry Glaze Ribbon */}
      <div className="grid h-1.5 w-full grid-cols-3">
        <div className="bg-[#3D5A4C]" />
        <div className="bg-[#C87D28]" />
        <div className="bg-[#9E2F2B]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-2xl bg-[#3D5A4C] ring-1 ring-white/15">
                <img
                  src="/images/routecatering-logo.png"
                  alt="Route Catering"
                  className="h-full w-full object-cover scale-115"
                />
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-white">Route Catering</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E6A34B]">
                  Fine Catering Atelier
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F5F0E3]/78">
              Рөүт Катеринг ХХК — Хурал уулзалт, хүлээн авалт, шинэ жил, төрсөн өдөр болон гэр бүлийн
              баярын ширээг амт ба үнэрийн төгс зохицлоор чимнэ.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={shop.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-[#C87D28] hover:bg-[#C87D28] transition-colors"
              >
                <Instagram className="h-4 w-4" />
                <span>@catering.ub</span>
              </a>
              <a
                href={shop.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:border-white hover:bg-white hover:text-[#1E3128] transition-colors"
              >
                <Facebook className="h-4 w-4" />
                <span>CateringByRoute</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
              Катеринг цэс
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5F0E3]/80">
              {COURSE_META.map((c) => (
                <li key={c.key}>
                  <Link href={`/shop?course=${c.key}`} className="hover:text-white transition-colors">
                    {c.titleMn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
              Захиалга
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F5F0E3]/80">
              <li>
                <Link href="/shop" className="hover:text-white">
                  Бүх 94 хоол үзэх
                </Link>
              </li>
              <li>
                <Link href="/#event-planner" className="hover:text-white">
                  Арга хэмжээний тооцоолуур
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-white">
                  Хүргэлт &amp; QPay / НӨАТ
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white">
                  Захиалга шалгах
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
              Гал тогоо &amp; Холбоо барих
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F5F0E3]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E6A34B]" />
                <span>{shop.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#E6A34B]" />
                <a href={`tel:${shop.phone}`} className="hover:text-white">
                  {shop.phone} (Telegram, WhatsApp, Viber)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#E6A34B]" />
                <a href={`mailto:${shop.email}`} className="hover:text-white">
                  {shop.email}
                </a>
              </li>
            </ul>

            <div className="mt-5 rounded-2xl border border-white/12 bg-white/6 p-3.5 text-xs text-[#F5F0E3]/80">
              <p className="font-bold text-white">QPay &amp; Дансны мэдээлэл</p>
              <p className="mt-1">
                {shop.bankTransfer.bankName}:{" "}
                <span className="font-mono text-[#E6A34B]">{shop.bankTransfer.accountNumber}</span>
              </p>
              <p className="mt-0.5">{shop.bankTransfer.accountName}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#F5F0E3]/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {shop.companyName} (Route Catering). Бүх эрх хуулиар хамгаалагдсан.</p>
          <p>routecatering.mn · erxes 3.0 e-Commerce Ready</p>
        </div>
      </div>
    </footer>
  );
}
