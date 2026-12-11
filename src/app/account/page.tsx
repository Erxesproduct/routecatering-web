"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart, Package, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/catalog";

export default function AccountPage() {
  const { orders, wishlist, cartCount } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-[#1E3128] p-7 text-white sm:p-10">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/12">
            <User className="h-7 w-7 text-[#E6A34B]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
              Route Catering Guest
            </p>
            <h1 className="font-display text-3xl font-bold">Миний бүртгэл &amp; Захиалгууд</h1>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <Link href="/orders" className="rounded-2xl bg-white/10 p-4 hover:bg-white/15">
            <Package className="h-5 w-5 text-[#E6A34B]" />
            <p className="mt-2 text-2xl font-bold">{orders.length}</p>
            <p className="text-xs text-white/75">Захиалга</p>
          </Link>
          <Link href="/wishlist" className="rounded-2xl bg-white/10 p-4 hover:bg-white/15">
            <Heart className="h-5 w-5 text-[#F0A4A0]" />
            <p className="mt-2 text-2xl font-bold">{wishlist.length}</p>
            <p className="text-xs text-white/75">Хадгалсан</p>
          </Link>
          <Link href="/cart" className="rounded-2xl bg-white/10 p-4 hover:bg-white/15">
            <ShoppingBag className="h-5 w-5 text-[#E6A34B]" />
            <p className="mt-2 text-2xl font-bold">{cartCount}</p>
            <p className="text-xs text-white/75">Сагсанд</p>
          </Link>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#1E3128]">Сүүлийн захиалгууд</h2>
          <Link href="/orders" className="text-xs font-bold text-[#9E2F2B] hover:underline">
            Бүгдийг харах →
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5F544B]">
            <p>Одоогоор захиалга бүртгэгдээгүй байна.</p>
            <Link
              href="/shop"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E3128] px-5 py-2.5 text-xs font-bold text-white"
            >
              <span>Цэс үзэх</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.slice(0, 5).map((o) => (
              <Link
                key={o.orderNumber}
                href={`/orders/${encodeURIComponent(o.orderNumber)}`}
                className="flex items-center justify-between rounded-2xl border border-[#3D5A4C]/12 bg-[#FAF5EB] p-4 hover:border-[#1E3128]"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-[#1E3128]">{o.orderNumber}</p>
                  <p className="text-xs text-[#5F544B]">
                    {o.deliveryZoneLabel} · {o.items.length} төрлийн хоол
                  </p>
                </div>
                <span className="font-bold text-[#1B1613]">{formatMnt(o.totalMnt)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
