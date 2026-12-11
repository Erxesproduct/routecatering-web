import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getAllProducts } from "@/lib/catalog";
import { ShopCatalogClient } from "@/components/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Бүх катеринг цэс — 94 хоол & багц",
  description:
    "Route Catering Mongolia бүх 94 нэрийн хоол, гэр бүлийн зоог, канапе зууш, салад, шөл, амттан ба арга хэмжээний багцууд.",
};

export default function ShopPage() {
  const products = getAllProducts();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#5F544B]">
          Цэс ачаалж байна...
        </div>
      }
    >
      <ShopCatalogClient products={products} />
    </Suspense>
  );
}
