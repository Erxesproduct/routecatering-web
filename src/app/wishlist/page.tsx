"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { getAllProducts } from "@/lib/catalog";
import { DishCard } from "@/components/DishCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const products = getAllProducts().filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold text-[#1B1613]">
        Хадгалсан <span className="italic text-[#1E3128]">цэс</span> ({products.length})
      </h1>

      {products.length === 0 ? (
        <div className="mt-8 rounded-[2rem] border border-[#3D5A4C]/12 bg-white py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#9E2F2B]/45" />
          <p className="mt-4 font-display text-2xl font-bold text-[#1E3128]">
            Хадгалсан хоол алга байна
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-3 text-xs font-bold text-white hover:bg-[#C87D28]"
          >
            <span>Цэс үзэх</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {products.map((dish) => (
            <DishCard key={dish.id} product={dish} />
          ))}
        </div>
      )}
    </div>
  );
}
