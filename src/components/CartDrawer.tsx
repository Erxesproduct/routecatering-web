"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt } from "@/lib/catalog";

const FREE_DELIVERY_THRESHOLD = 1000000;

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_DELIVERY_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-[#1B1613]/60 backdrop-blur-sm"
          onClick={() => setCartDrawerOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="flex h-full w-full max-w-md flex-col bg-[#FAF5EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#1E3128] px-5 py-4 text-[#FAF5EB]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#E6A34B]" />
                <h2 className="font-display text-xl font-bold">Захиалгын сагс ({cartCount})</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Хаах"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-[#3D5A4C]/15 bg-[#F2E9DA] px-5 py-3">
              <div className="flex items-center gap-2 text-xs text-[#1E3128]">
                <Truck className="h-4 w-4 shrink-0 text-[#C87D28]" />
                {remaining === 0 && cartSubtotal > 0 ? (
                  <span className="font-bold text-[#3D5A4C]">
                    1,000,000₮+ болсон тул УБ ҮНЭГҮЙ хүргэлт идэвхжлээ!
                  </span>
                ) : (
                  <span>
                    Дахин <strong>{formatMnt(remaining)}</strong> нэмбэл ҮНЭГҮЙ хүргэлттэй (Маршал таун 109-өөс үнэгүй авах боломжтой)
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#3D5A4C]/15">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C87D28] to-[#3D5A4C] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#3D5A4C]/10 text-[#1E3128]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-4 font-display text-2xl font-bold text-[#1E3128]">
                    Таны сагс хоосон байна
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#5F544B]">
                    Шинэхэн бэлтгэсэн халуун зоог, канапе зууш, амттанаас сонгоорой.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCartDrawerOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-3 text-xs font-bold text-white hover:bg-[#C87D28]"
                  >
                    <span>Цэс үзэх</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((item) => (
                    <li
                      key={`${item.productId}-${item.selectedOption || ""}`}
                      className="flex gap-3.5 rounded-2xl border border-[#3D5A4C]/12 bg-white p-3"
                    >
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F2E9DA]"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="line-clamp-2 text-sm font-bold text-[#1B1613] hover:text-[#9E2F2B]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-[#5F544B]">{item.servingTag}</p>
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#1E3128]">
                            {formatMnt(item.unitPrice * item.quantity)}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.productId, item.selectedOption, item.quantity - 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3D5A4C]/20 text-[#1E3128] hover:bg-[#FAF5EB]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(item.productId, item.selectedOption, item.quantity + 1)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3D5A4C]/20 text-[#1E3128] hover:bg-[#FAF5EB]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.productId, item.selectedOption)}
                              className="ml-1 flex h-7 w-7 items-center justify-center rounded-full text-[#9E2F2B] hover:bg-[#9E2F2B]/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#3D5A4C]/15 bg-white p-5">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-[#5F544B]">Нийт дүн</span>
                  <span className="font-display text-2xl font-bold text-[#1E3128]">
                    {formatMnt(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#5F544B]">
                  Арга хэмжээний өдөр, цаг болон хүргэлтийг дараагийн алхамд сонгоно.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setCartDrawerOpen(false)}
                    className="flex items-center justify-center rounded-full border border-[#1E3128]/20 py-3 text-xs font-bold text-[#1E3128] hover:bg-[#FAF5EB]"
                  >
                    Сагс харах
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setCartDrawerOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#9E2F2B] py-3 text-xs font-bold text-white hover:bg-[#C87D28] transition-colors"
                  >
                    <span>Захиалах</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
