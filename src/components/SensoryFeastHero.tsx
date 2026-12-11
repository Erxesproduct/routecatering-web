"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarClock, Flame, ShoppingBag, Sparkles, UtensilsCrossed } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt, getEffectivePrice } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

interface TastingSpot {
  product: Product;
  aromaTag: string;
  accentHex: string;
}

export function SensoryFeastHero({
  spots,
  totalDishes,
}: {
  spots: TastingSpot[];
  totalDishes: number;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const { addToCart } = useStore();
  const current = spots[activeIdx] ?? spots[0];

  return (
    <section className="relative overflow-hidden bg-[#1B1613] text-[#FAF5EB]">
      {/* Full-bleed candlelit feast photography with warm editorial gradient */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-feast.jpg"
          alt="Route Catering — Халуун розмаринтай хонины гуя ба үхрийн гол махны баярын ширээ"
          className="h-full w-full object-cover opacity-52"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14100D]/95 via-[#1B1613]/80 to-[#1E3128]/72" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B1613] via-transparent to-[#14100D]/55" />
      </div>

      {/* Warm saffron aroma glow */}
      <div className="aroma-glow pointer-events-none absolute left-1/3 top-1/4 h-80 w-80 rounded-full bg-[#C87D28]/30 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Manifesto */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E6A34B]/40 bg-[#1E3128]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E6A34B] backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5" />
                <span>Шинэхэн халуун үнэр · Route Catering UB</span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.06] text-white sm:text-6xl">
                Ширээ бүр дээр{" "}
                <span className="italic text-[#E6A34B]">амт ба үнэрийн</span>{" "}
                жинхэнэ баяр.
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#F5F0E3]/82 sm:text-base">
                Шарах шүүгээнээс дөнгөж гарсан розмаринтай хонины бүтэн гуя, шүүслэг үхрийн гол
                мах, алтлаг Mini Beef Wellington, Бри бяслагтай брускетта, гар аргаар жигнэсэн
                тарт — нийт <strong className="text-white">{totalDishes} нэрийн</strong> шинэхэн
                катеринг цэс.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C87D28] px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-[#C87D28]/30 hover:bg-[#9E2F2B] transition-colors"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  <span>Бүх 94 хоолны цэс үзэх</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#event-planner"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white hover:text-[#1E3128] transition-colors"
                >
                  <CalendarClock className="h-4 w-4 text-[#E6A34B]" />
                  <span>Хүний тоогоор тооцоолох</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                <div>
                  <p className="font-display text-2xl font-bold text-[#E6A34B]">94+</p>
                  <p className="text-[11px] text-[#F5F0E3]/75">Шинэхэн хоол &amp; багц</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-white">24–48ц</p>
                  <p className="text-[11px] text-[#F5F0E3]/75">Урьдчилсан захиалга</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#E6A34B]">1 сая₮+</p>
                  <p className="text-[11px] text-[#F5F0E3]/75">УБ үнэгүй хүргэлт</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Interactive Chef's Tasting Board */}
          {current && (
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-[#1E3128]/92 p-5 shadow-2xl backdrop-blur-md sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white"
                    style={{ backgroundColor: current.accentHex }}
                  >
                    <Sparkles className="h-3 w-3" />
                    {current.aromaTag}
                  </span>
                  <span className="text-[11px] font-medium text-[#F5F0E3]/70">
                    {current.product.servingTag}
                  </span>
                </div>

                {/* Mouthwatering Full-Bleed Dish Plate */}
                <div className="relative mt-4 overflow-hidden rounded-2xl bg-[#14100D]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.product.id}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.35 }}
                    >
                      <Link
                        href={`/products/${current.product.slug}`}
                        className="block aspect-[4/3.2] w-full overflow-hidden"
                      >
                        <img
                          src={current.product.images[0]}
                          alt={current.product.name}
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${current.product.slug}`}
                      className="line-clamp-1 font-display text-2xl font-bold text-white hover:text-[#E6A34B]"
                    >
                      {current.product.name}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#F5F0E3]/80">
                      {current.product.sensoryNote}
                    </p>
                    <p className="mt-2 font-display text-2xl font-bold text-[#E6A34B]">
                      {formatMnt(getEffectivePrice(current.product))}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(current.product, 1)}
                    aria-label="Сагсанд нэмэх"
                    className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#C87D28] text-white shadow-lg hover:bg-[#9E2F2B] transition-colors"
                  >
                    <ShoppingBag className="h-5 w-5" />
                  </button>
                </div>

                {/* 4-Dish Sensory Selector */}
                <div className="mt-5 border-t border-white/12 pt-4">
                  <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5F0E3]/65">
                    Тогоочийн амталгаа сонгох
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {spots.map((spot, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={spot.product.id}
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          className={`overflow-hidden rounded-xl border p-1 transition-all ${
                            active
                              ? "border-[#E6A34B] bg-white/15 ring-2 ring-[#E6A34B]/40"
                              : "border-white/12 bg-white/5 opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={spot.product.images[0]}
                            alt={spot.product.name}
                            className="aspect-square w-full rounded-lg object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
