"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { CourseKey, Product } from "@/lib/types";
import { COURSE_META, getEffectivePrice } from "@/lib/catalog";
import { DishCard } from "@/components/DishCard";

type SortOption = "featured" | "price-asc" | "price-desc";

export function ShopCatalogClient({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCourse = (searchParams.get("course") as CourseKey | null) || "all";

  const [query, setQuery] = useState(initialQuery);
  const [selectedCourse, setSelectedCourse] = useState<CourseKey | "all">(initialCourse);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCourse !== "all" && p.courseKey !== selectedCourse) return false;
      if (q) {
        const hay = `${p.name} ${p.categoryName} ${p.sensoryNote} ${p.servingTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return getEffectivePrice(a) - getEffectivePrice(b);
      if (sortBy === "price-desc") return getEffectivePrice(b) - getEffectivePrice(a);
      return Number(b.isFeatured) - Number(a.isFeatured) || b.id - a.id;
    });
  }, [products, query, selectedCourse, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-[#1E3128] p-6 text-[#FAF5EB] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6A34B]">
          Route Catering Menu · {products.length} нэрийн хоол
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-5xl">
          Бүх катеринг цэс
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#F5F0E3]/80">
          Гэр бүлийн халуун зоог, арга хэмжээний багц, канапе зууш, шинэ салад, халуун зутан шөл
          болон гар аргаар жигнэсэн амттанаас сонгон захиалаарай.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F544B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Хоолны нэр, орцоор хайх (ж: lamb, salmon, wellington, brie, brownie)..."
              className="w-full rounded-full bg-white py-3 pl-11 pr-10 text-sm text-[#1B1613] placeholder:text-[#5F544B]/70 focus:outline-none focus:ring-2 focus:ring-[#E6A34B]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#5F544B]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Эрэмбэлэх"
            className="rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white focus:outline-none [&>option]:text-[#1B1613]"
          >
            <option value="featured">Тогоочийн санал</option>
            <option value="price-asc">Үнэ: Бага → Их</option>
            <option value="price-desc">Үнэ: Их → Бага</option>
          </select>
        </div>
      </div>

      {/* Course Pills */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedCourse("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
            selectedCourse === "all"
              ? "bg-[#1E3128] text-white"
              : "border border-[#3D5A4C]/18 bg-white text-[#1B1613] hover:border-[#1E3128]"
          }`}
        >
          Бүгд ({products.length})
        </button>
        {COURSE_META.map((c) => {
          const count = products.filter((p) => p.courseKey === c.key).length;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setSelectedCourse(c.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                selectedCourse === c.key
                  ? "bg-[#1E3128] text-white"
                  : "border border-[#3D5A4C]/18 bg-white text-[#1B1613] hover:border-[#1E3128]"
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.accentHex }} />
              <span>
                {c.titleMn} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#3D5A4C]/12 bg-white py-16 text-center">
          <p className="font-display text-2xl font-bold text-[#1E3128]">
            Тохирох хоол олдсонгүй
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCourse("all");
            }}
            className="mt-5 rounded-full bg-[#1E3128] px-6 py-2.5 text-xs font-bold text-white"
          >
            Бүх цэс харуулах
          </button>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {filtered.map((dish) => (
            <DishCard key={dish.id} product={dish} />
          ))}
        </div>
      )}
    </div>
  );
}
