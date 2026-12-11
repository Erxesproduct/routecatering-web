"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Flame, Heart, ShoppingBag, Users, X } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt, getEffectivePrice } from "@/lib/catalog";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isWishlisted } =
    useStore();
  const [activeImage, setActiveImage] = useState(0);

  const product = quickViewProduct;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1613]/75 p-4 backdrop-blur-sm"
          onClick={() => {
            setActiveImage(0);
            setQuickViewProduct(null);
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#3D5A4C]/20 bg-[#FAF5EB] shadow-2xl md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setActiveImage(0);
                setQuickViewProduct(null);
              }}
              aria-label="Хаах"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1E3128] shadow-sm hover:bg-[#1E3128] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col justify-between bg-[#1B1613] p-4">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={product.images[activeImage] || product.images[0]}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              </div>
              {product.images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {product.images.slice(0, 5).map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border transition-all ${
                        activeImage === idx
                          ? "border-[#E6A34B] ring-2 ring-[#E6A34B]/40"
                          : "border-white/20 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#1E3128] px-3 py-1 text-[11px] font-semibold text-[#F5F0E3]">
                    {product.categoryName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#C87D28]/15 px-3 py-1 text-[11px] font-semibold text-[#9E2F2B]">
                    <Users className="h-3 w-3" />
                    {product.servingTag}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold leading-snug text-[#1B1613] sm:text-3xl">
                  {product.name}
                </h3>

                <p className="mt-2 font-display text-3xl font-bold text-[#1E3128]">
                  {formatMnt(getEffectivePrice(product))}
                </p>

                <div className="mt-3 flex items-start gap-2 rounded-2xl bg-[#F2E9DA] p-3 text-xs text-[#5F544B]">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D28]" />
                  <span>{product.sensoryNote}</span>
                </div>

                <p className="mt-3 line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-[#5F544B]">
                  {product.description}
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product, 1);
                      setQuickViewProduct(null);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#9E2F2B] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#1E3128] transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Захиалгад нэмэх</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Хадгалах"
                    className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                      isWishlisted(product.id)
                        ? "border-[#9E2F2B] bg-[#9E2F2B] text-white"
                        : "border-[#3D5A4C]/25 bg-white text-[#1E3128] hover:border-[#9E2F2B]"
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${isWishlisted(product.id) ? "fill-current" : ""}`} />
                  </button>
                </div>

                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-[#3D5A4C]/20 bg-white py-2.5 text-xs font-semibold text-[#1E3128] hover:border-[#1E3128]"
                >
                  <span>Орц &amp; Дэлгэрэнгүй үзэх</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
