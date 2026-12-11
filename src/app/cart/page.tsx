"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/catalog";

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1B1613]">
        Таны <span className="italic text-[#1E3128]">захиалгын сагс</span>
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-[#3D5A4C]/12 bg-white py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#1E3128]/35" />
          <p className="mt-4 font-display text-2xl font-bold text-[#1E3128]">Сагс хоосон байна</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-3 text-xs font-bold text-white hover:bg-[#C87D28]"
          >
            <span>Цэс рүү буцах</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={`${item.productId}-${item.selectedOption || ""}`}
                className="flex flex-col gap-4 rounded-3xl border border-[#3D5A4C]/12 bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F2E9DA]"
                >
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-display text-xl font-bold text-[#1B1613] hover:text-[#9E2F2B]"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#5F544B]">{item.servingTag}</p>
                  <p className="mt-1 text-sm font-bold text-[#1E3128]">
                    {formatMnt(item.unitPrice)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="flex items-center gap-1.5 rounded-full border border-[#3D5A4C]/20 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.selectedOption, item.quantity - 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#FAF5EB]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.selectedOption, item.quantity + 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#FAF5EB]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.selectedOption)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#9E2F2B] hover:bg-[#9E2F2B]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl border border-[#3D5A4C]/15 bg-white p-6 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#1E3128]">Захиалгын дүн</h2>
              <div className="mt-4 space-y-2.5 border-b border-[#3D5A4C]/12 pb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5F544B]">Хоолны дүн</span>
                  <span className="font-bold">{formatMnt(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5F544B]">Хүргэлт</span>
                  <span className="text-xs text-[#3D5A4C]">1 сая₮+ ҮНЭГҮЙ</span>
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-sm font-bold">Нийт</span>
                <span className="font-display text-3xl font-bold text-[#1E3128]">
                  {formatMnt(cartSubtotal)}
                </span>
              </div>
              <Link
                href="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#9E2F2B] py-3.5 text-sm font-bold text-white hover:bg-[#C87D28] transition-colors"
              >
                <span>Огноо, цаг &amp; төлбөр рүү</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
