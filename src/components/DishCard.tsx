"use client";

import React from "react";
import Link from "next/link";
import { Eye, Flame, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt, getEffectivePrice } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

export function DishCard({ product, badge }: { product: Product; badge?: string }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const liked = isWishlisted(product.id);
  const price = getEffectivePrice(product);
  const primaryImg = product.images[0] || "/images/routecatering-logo.png";
  const secondaryImg = product.images[1] || null;

  return (
    <article className="dish-card group flex flex-col overflow-hidden rounded-3xl border border-[#3D5A4C]/14 bg-white">
      {/* Full-bleed Appetizing Culinary Photography */}
      <div className="relative aspect-[4/3.6] overflow-hidden bg-[#1B1613]">
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-all duration-700 ${
              secondaryImg
                ? "group-hover:scale-108 group-hover:opacity-0"
                : "group-hover:scale-108"
            }`}
          />
          {secondaryImg && (
            <img
              src={secondaryImg}
              alt={`${product.name} — нэмэлт харагдац`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:scale-108 group-hover:opacity-100"
            />
          )}
          {/* Warm bottom vignette so food pops */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1B1613]/65 via-transparent to-transparent" />
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {(badge || product.isFeatured) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#9E2F2B] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
              <Flame className="h-3 w-3 text-[#F5D38E]" />
              {badge || "Тогоочийн онцлох"}
            </span>
          )}
          <span className="rounded-full bg-[#FAF5EB]/92 px-2.5 py-1 text-[10px] font-semibold text-[#1E3128] backdrop-blur-sm">
            {product.servingTag}
          </span>
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Дуртай хоолондоо хадгалах"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition-colors ${
            liked
              ? "bg-[#9E2F2B] text-white"
              : "bg-[#FAF5EB]/90 text-[#1E3128] hover:bg-[#9E2F2B] hover:text-white"
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
        </button>

        {/* Quick Order Actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1E3128] py-2.5 text-xs font-bold text-[#FAF5EB] shadow-md hover:bg-[#C87D28] transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Сагсанд</span>
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Шууд харах"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF5EB] text-[#1E3128] shadow-md hover:bg-[#C87D28] hover:text-white transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Culinary Info */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-semibold text-[#C87D28]">{product.categoryName}</p>
          <Link
            href={`/products/${product.slug}`}
            className="mt-1 line-clamp-2 block font-display text-xl font-bold leading-snug text-[#1B1613] group-hover:text-[#9E2F2B] transition-colors"
          >
            {product.name}
          </Link>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5F544B]">
            {product.sensoryNote}
          </p>
        </div>

        <div className="mt-3.5 flex items-baseline justify-between border-t border-[#3D5A4C]/10 pt-3">
          <span className="font-display text-xl font-bold text-[#1E3128]">
            {formatMnt(price)}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3D5A4C]">
            Шинэхэн бэлтгэнэ
          </span>
        </div>
      </div>
    </article>
  );
}
