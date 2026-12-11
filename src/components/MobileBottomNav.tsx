"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, Heart, Home, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useStore } from "@/lib/store-context";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, wishlist, setCartDrawerOpen } = useStore();

  const items = [
    { href: "/", label: "Нүүр", icon: Home },
    { href: "/shop", label: "Цэс", icon: UtensilsCrossed },
    { href: "/delivery", label: "Хүргэлт", icon: CalendarClock },
    { href: "/wishlist", label: "Хадгалсан", icon: Heart, badge: wishlist.length },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#3D5A4C]/15 bg-[#FAF5EB]/96 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 py-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold ${
                active ? "text-[#1E3128]" : "text-[#5F544B]"
              }`}
            >
              <div className="relative">
                <Icon className={`h-5 w-5 ${active ? "text-[#C87D28]" : ""}`} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#9E2F2B] px-1 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setCartDrawerOpen(true)}
          className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold text-[#1E3128]"
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5 text-[#9E2F2B]" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#C87D28] px-1 text-[9px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </div>
          <span>Сагс</span>
        </button>
      </div>
    </nav>
  );
}
