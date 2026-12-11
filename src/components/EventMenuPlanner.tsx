"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShoppingBag, Sparkles, Truck, Users } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt, getEffectivePrice } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";

export interface HydratedEventPreset {
  id: string;
  titleMn: string;
  subtitleMn: string;
  accentHex: string;
  backdropImage: string;
  descriptionMn: string;
  recommendedGuests: number;
  products: Product[];
}

const GUEST_STEPS = [10, 20, 30, 50];

export function EventMenuPlanner({ presets }: { presets: HydratedEventPreset[] }) {
  const [selectedId, setSelectedId] = useState(presets[0]?.id || "");
  const [guestCount, setGuestCount] = useState(20);
  const { addMenuSetToCart, addToCart } = useStore();

  const active = presets.find((p) => p.id === selectedId) ?? presets[0];
  if (!active) return null;

  // Compute smart quantities per dish based on guest count & dish type
  const plannedEntries = active.products.map((product) => {
    const price = getEffectivePrice(product);
    let qty = 1;
    if (price >= 180000) {
      qty = Math.max(1, Math.ceil(guestCount / 10));
    } else if (price >= 40000) {
      qty = Math.max(1, Math.ceil(guestCount / 5));
    } else {
      qty = guestCount;
    }
    return { product, quantity: qty, lineTotal: price * qty };
  });

  const totalMnt = plannedEntries.reduce((s, e) => s + e.lineTotal, 0);
  const perGuestMnt = Math.round(totalMnt / guestCount);
  const qualifiesFreeDelivery = totalMnt >= 1000000;

  return (
    <section
      id="event-planner"
      className="border-y border-[#3D5A4C]/15 bg-[#F2E9DA] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E2F2B]">
              Interactive Catering Planner
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#1B1613] sm:text-5xl">
              Арга хэмжээний <span className="italic text-[#1E3128]">меню тооцоолох</span>
            </h2>
          </div>

          {/* Guest Count Selector */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#3D5A4C]/15 bg-white p-2">
            <span className="inline-flex items-center gap-1.5 px-2 text-xs font-bold text-[#1E3128]">
              <Users className="h-4 w-4 text-[#C87D28]" />
              Зочдын тоо:
            </span>
            {GUEST_STEPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGuestCount(g)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  guestCount === g
                    ? "bg-[#1E3128] text-[#FAF5EB]"
                    : "bg-[#FAF5EB] text-[#1E3128] hover:bg-[#E6DFD2]"
                }`}
              >
                {g} хүн
              </button>
            ))}
          </div>
        </div>

        {/* Occasion Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {presets.map((preset) => {
            const selected = preset.id === active.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedId(preset.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                  selected
                    ? "bg-[#1E3128] text-white shadow-md"
                    : "border border-[#3D5A4C]/15 bg-white text-[#1B1613] hover:border-[#1E3128]"
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: preset.accentHex }}
                />
                <span>{preset.titleMn}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${active.id}-${guestCount}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mt-8 grid gap-6 lg:grid-cols-12"
          >
            {/* Left Banquet Visual + Quote Card */}
            <div className="relative overflow-hidden rounded-[2rem] border border-[#3D5A4C]/15 bg-[#1E3128] lg:col-span-5">
              <img
                src={active.backdropImage}
                alt={active.titleMn}
                className="h-full min-h-[300px] w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16231D] via-[#16231D]/55 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 text-white">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white"
                  style={{ backgroundColor: active.accentHex }}
                >
                  <Sparkles className="h-3 w-3" />
                  {guestCount} зочинд тооцсон санал
                </span>
                <h3 className="mt-3 font-display text-3xl font-bold">{active.titleMn}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#F5F0E3]/82">
                  {active.descriptionMn}
                </p>

                <div className="mt-5 rounded-2xl border border-white/15 bg-[#1E3128]/92 p-4 backdrop-blur-md">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#F5F0E3]/75">
                        1 хүнд ногдох дундаж: <strong>{formatMnt(perGuestMnt)}</strong>
                      </p>
                      <p className="font-display text-3xl font-bold text-[#E6A34B]">
                        {formatMnt(totalMnt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        addMenuSetToCart(
                          plannedEntries.map((e) => ({
                            product: e.product,
                            quantity: e.quantity,
                          })),
                          `${active.titleMn} (${guestCount} хүн)`
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#C87D28] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#9E2F2B] transition-colors"
                    >
                      <Check className="h-4 w-4" />
                      <span>Менюг сагслах</span>
                    </button>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#F5F0E3]/80">
                    <Truck className="h-3.5 w-3.5 text-[#E6A34B]" />
                    {qualifiesFreeDelivery
                      ? "1,000,000₮-с дээш тул Улаанбаатар хот дотор ҮНЭГҮЙ хүргэлттэй!"
                      : "Маршал таун 109-өөс үнэгүй авах эсвэл 1,000,000₮+ болгож үнэгүй хүргүүлнэ."}
                  </p>
                </div>
              </div>
            </div>

            {/* Right 4 Planned Dishes */}
            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              {plannedEntries.map(({ product, quantity, lineTotal }) => (
                <div
                  key={product.id}
                  className="dish-card flex flex-col justify-between rounded-3xl border border-[#3D5A4C]/12 bg-white p-3.5 sm:p-4"
                >
                  <div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative block aspect-[4/3.2] overflow-hidden rounded-2xl bg-[#1B1613]"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <span className="absolute right-2 top-2 rounded-full bg-[#1E3128]/90 px-2.5 py-0.5 text-[11px] font-bold text-[#E6A34B]">
                        × {quantity} ш
                      </span>
                    </Link>
                    <Link
                      href={`/products/${product.slug}`}
                      className="mt-3 line-clamp-2 block font-display text-lg font-bold text-[#1B1613] hover:text-[#9E2F2B]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 line-clamp-2 text-[11px] text-[#5F544B]">
                      {product.sensoryNote}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#3D5A4C]/10 pt-3">
                    <div>
                      <p className="text-[10px] text-[#5F544B]">
                        {quantity} × {formatMnt(getEffectivePrice(product))}
                      </p>
                      <p className="text-sm font-bold text-[#1E3128]">{formatMnt(lineTotal)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product, quantity)}
                      aria-label="Сагсанд нэмэх"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E3128] text-white hover:bg-[#C87D28] transition-colors"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
