"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Flame,
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { COURSE_META, formatMnt, getAllProducts, getEffectivePrice } from "@/lib/catalog";

const NAV_LINKS = [
  { href: "/", label: "Нүүр" },
  { href: "/shop", label: "Бүх цэс" },
  { href: "/#event-planner", label: "Багц тооцоолох" },
  { href: "/delivery", label: "Хүргэлт & Нөхцөл" },
  { href: "/orders", label: "Захиалга" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, setCartDrawerOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return getAllProducts()
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.sensoryNote.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchOpen(false);
    router.push(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
  }

  return (
    <>
      {/* Top Culinary Announcement Bar */}
      <div className="bg-[#1E3128] text-[#F5F0E3] text-[11px] sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 truncate">
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#E6A34B]" />
            <span className="truncate font-medium">
              Шинэхэн бэлтгэсэн халуун катеринг · 1,000,000₮+ ҮНЭГҮЙ хүргэлт · Маршал таун 109
            </span>
          </div>
          <a
            href="tel:80303355"
            className="hidden shrink-0 items-center gap-1.5 text-[#E6A34B] hover:text-white transition-colors md:inline-flex"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Telegram / WhatsApp / Viber: 8030-3355</span>
          </a>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#3D5A4C]/15 bg-[#FAF5EB]/94 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6 lg:px-8">
          {/* Mobile menu + search */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Цэс нээх"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#3D5A4C]/10"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Хайлт"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#3D5A4C]/10"
            >
              <Search className="h-5 w-5" />
            </button>
          </div>

          {/* Official Emblem */}
          <Link href="/" className="group flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 overflow-hidden rounded-xl bg-[#3D5A4C] shadow-sm ring-1 ring-[#3D5A4C]/25 transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11">
              <img
                src="/images/routecatering-logo.png"
                alt="Route Catering logo"
                className="h-full w-full object-cover scale-115"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-bold tracking-[0.04em] text-[#1E3128] sm:text-2xl">
                Route Catering
              </span>
              <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#C87D28]">
                Fine Catering Atelier
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : !link.href.includes("#") && pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#1E3128] text-[#FAF5EB]"
                      : "text-[#1B1613]/80 hover:bg-[#3D5A4C]/10 hover:text-[#1E3128]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Хоол хайх"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#3D5A4C]/10 lg:flex"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <Link
              href="/account"
              aria-label="Бүртгэл"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#3D5A4C]/10 sm:flex"
            >
              <User className="h-[19px] w-[19px]" />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Дуртай хоол"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#3D5A4C]/10"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9E2F2B] px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Сагс"
              className="flex h-10 items-center gap-2 rounded-full bg-[#1E3128] px-3.5 text-sm font-semibold text-[#FAF5EB] shadow-sm hover:bg-[#3D5A4C] transition-colors sm:px-4"
            >
              <ShoppingBag className="h-4 w-4 text-[#E6A34B]" />
              <span className="hidden sm:inline">Захиалга</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C87D28] px-1.5 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#1B1613]/70 p-4 pt-16 backdrop-blur-sm sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#3D5A4C]/20 bg-[#FAF5EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-[#3D5A4C]/15 px-5 py-4"
            >
              <Search className="h-5 w-5 text-[#C87D28]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Lamb, Beef Wellington, Salmon, Cheese Platter, Brownie, Салад..."
                className="w-full bg-transparent text-base text-[#1B1613] placeholder:text-[#5F544B]/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#5F544B] hover:bg-[#3D5A4C]/10"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-5">
              {query.trim().length < 2 ? (
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#5F544B]">
                    Цэсний төрлүүд
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COURSE_META.map((c) => (
                      <Link
                        key={c.key}
                        href={`/shop?course=${c.key}`}
                        onClick={() => setSearchOpen(false)}
                        className="rounded-full border border-[#3D5A4C]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E3128] hover:border-[#C87D28] hover:text-[#9E2F2B]"
                      >
                        {c.titleMn}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : searchResults.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#5F544B]">
                  «{query}» хайлтад тохирох хоол олдсонгүй.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3.5 rounded-2xl bg-white p-2.5 hover:bg-[#F2E9DA] transition-colors"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#1B1613]">{p.name}</p>
                        <p className="truncate text-xs text-[#5F544B]">{p.sensoryNote}</p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-[#1E3128]">
                        {formatMnt(getEffectivePrice(p))}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1B1613]/65 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-[84%] max-w-xs flex-col bg-[#FAF5EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#1E3128] px-5 py-4 text-[#FAF5EB]">
              <div className="flex items-center gap-2.5">
                <UtensilsCrossed className="h-5 w-5 text-[#E6A34B]" />
                <span className="font-display text-xl font-bold">Route Catering</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="space-y-1">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-2xl px-4 py-3 text-base font-semibold text-[#1B1613] hover:bg-[#3D5A4C]/10"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="mt-6 border-t border-[#3D5A4C]/15 pt-5">
                <p className="mb-3 px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5F544B]">
                  Цэсний ангилал
                </p>
                <div className="space-y-1">
                  {COURSE_META.map((c) => (
                    <Link
                      key={c.key}
                      href={`/shop?course=${c.key}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#1B1613]/85 hover:bg-white"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: c.accentHex }}
                      />
                      <span className="truncate">{c.titleMn}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#3D5A4C]/15 bg-[#F2E9DA] p-4 text-xs text-[#5F544B]">
              <p className="font-bold text-[#1E3128]">Маршал таун хотхон - 109 байр</p>
              <p className="mt-1">Утас / WhatsApp / Viber: 8030-3355</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
