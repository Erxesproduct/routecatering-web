"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Package, Search } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/catalog";
import { getOrderStatusMeta } from "@/lib/order-config";

export default function OrdersPage() {
  const router = useRouter();
  const { orders } = useStore();
  const [lookup, setLookup] = useState("");

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!lookup.trim()) return;
    router.push(`/orders/${encodeURIComponent(lookup.trim())}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-[#1E3128] p-7 text-white sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
          Order Tracking
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold">Захиалга хянах &amp; Баримт</h1>
        <form onSubmit={handleLookup} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F544B]" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Захиалгын дугаар (ж: RC-20261211-1234)"
              className="w-full rounded-full bg-white py-3 pl-11 pr-4 text-sm text-[#1B1613] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#C87D28] px-6 py-3 text-sm font-bold text-white hover:bg-[#9E2F2B]"
          >
            Шалгах
          </button>
        </form>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-2xl font-bold text-[#1B1613]">
          Таны сүүлийн захиалгууд ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-[#3D5A4C]/12 bg-white py-14 text-center">
            <Package className="mx-auto h-9 w-9 text-[#1E3128]/35" />
            <p className="mt-3 text-sm text-[#5F544B]">Одоогоор захиалга бүртгэгдээгүй байна.</p>
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-2.5 text-xs font-bold text-white"
            >
              <span>Цэс үзэх</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.map((order) => {
              const meta = getOrderStatusMeta(order.status);
              return (
                <Link
                  key={order.orderNumber}
                  href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                  className="flex flex-col justify-between gap-3 rounded-3xl border border-[#3D5A4C]/12 bg-white p-5 hover:border-[#1E3128] sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#1E3128]">
                        {order.orderNumber}
                      </span>
                      <span className="rounded-full bg-[#C87D28]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#9E2F2B]">
                        {meta.labelMn}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5F544B]">
                      {order.deliveryZoneLabel} · {order.items.length} төрлийн хоол
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-[#1B1613]">
                      {formatMnt(order.totalMnt)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#C87D28]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
