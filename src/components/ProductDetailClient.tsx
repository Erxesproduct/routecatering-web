"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Truck,
  Users,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt, getEffectivePrice } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { DishCard } from "@/components/DishCard";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addToCart, toggleWishlist, isWishlisted, setCartDrawerOpen } = useStore();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const liked = isWishlisted(product.id);
  const price = getEffectivePrice(product);
  const images = product.images.length > 0 ? product.images : ["/images/routecatering-logo.png"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#5F544B]">
        <Link href="/" className="hover:text-[#1E3128]">
          Нүүр
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#1E3128]">
          Бүх цэс
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?course=${product.courseKey}`} className="hover:text-[#1E3128]">
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-[#1E3128]">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Dish Gallery */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[2rem] border border-[#3D5A4C]/15 bg-[#1B1613] p-4 shadow-lg">
            <div className="overflow-hidden rounded-2xl">
              <img
                src={images[activeImage] || images[0]}
                alt={product.name}
                className="aspect-square w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-18 w-18 shrink-0 overflow-hidden rounded-xl border transition-all ${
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
        </div>

        {/* Dish Details */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[#1E3128] px-3.5 py-1 text-xs font-bold text-[#FAF5EB]">
                {product.categoryName}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C87D28]/15 px-3.5 py-1 text-xs font-bold text-[#9E2F2B]">
                <Users className="h-3.5 w-3.5" />
                {product.servingTag}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-[#1B1613] sm:text-5xl">
              {product.name}
            </h1>

            <p className="mt-4 font-display text-4xl font-bold text-[#1E3128]">
              {formatMnt(price)}
            </p>

            {/* Sensory Aroma Card */}
            <div className="mt-5 flex items-start gap-3 rounded-3xl border border-[#C87D28]/25 bg-[#FBF4E8] p-4">
              <Flame className="mt-0.5 h-5 w-5 shrink-0 text-[#C87D28]" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9E2F2B]">
                  Амт ба Үнэрийн онцлог
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#1B1613]">{product.sensoryNote}</p>
              </div>
            </div>

            {/* Full Description / Ingredients */}
            <div className="mt-5 rounded-3xl border border-[#3D5A4C]/12 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#1E3128]">
                Дэлгэрэнгүй тайлбар &amp; Орц
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#5F544B]">
                {product.description}
              </p>
            </div>

            {/* Quantity & Order CTA */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-[#3D5A4C]/25 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#FAF5EB]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#1E3128] hover:bg-[#FAF5EB]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, quantity);
                  setCartDrawerOpen(true);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#9E2F2B] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#9E2F2B]/25 hover:bg-[#1E3128] transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Захиалгад нэмэх · {formatMnt(price * quantity)}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Хадгалах"
                className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                  liked
                    ? "border-[#9E2F2B] bg-[#9E2F2B] text-white"
                    : "border-[#3D5A4C]/25 bg-white text-[#1E3128] hover:border-[#9E2F2B]"
                }`}
              >
                <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#3D5A4C]/12 bg-white p-3.5 text-xs">
                <Clock className="h-4 w-4 text-[#C87D28]" />
                <p className="mt-1.5 font-bold text-[#1E3128]">24–48 цагийн өмнө</p>
                <p className="mt-0.5 text-[#5F544B]">Шинэхэн бэлтгэж хүргэнэ</p>
              </div>
              <div className="rounded-2xl border border-[#3D5A4C]/12 bg-white p-3.5 text-xs">
                <Truck className="h-4 w-4 text-[#3D5A4C]" />
                <p className="mt-1.5 font-bold text-[#1E3128]">1 сая₮+ Үнэгүй</p>
                <p className="mt-0.5 text-[#5F544B]">Зориулалтын саванд</p>
              </div>
              <div className="rounded-2xl border border-[#3D5A4C]/12 bg-white p-3.5 text-xs">
                <MapPin className="h-4 w-4 text-[#9E2F2B]" />
                <p className="mt-1.5 font-bold text-[#1E3128]">Маршал таун 109</p>
                <p className="mt-0.5 text-[#5F544B]">Өөрөө авах 0₮</p>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-[#5F544B]">
              <Phone className="h-3.5 w-3.5 text-[#C87D28]" />
              <span>Яаралтай болон тусгай захиалга: 8030-3355 (Telegram / WhatsApp / Viber)</span>
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-[#3D5A4C]/15 pt-12">
          <h2 className="font-display text-3xl font-bold text-[#1B1613]">
            Хамт захиалахад <span className="italic text-[#1E3128]">төгс зохицох хоолнууд</span>
          </h2>
          <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {related.map((item) => (
              <DishCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
