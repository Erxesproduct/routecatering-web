import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, CreditCard, FileCheck2, MapPin, Truck } from "lucide-react";
import { DELIVERY_ZONES, FREE_DELIVERY_THRESHOLD_MNT, ORDER_STATUS_FLOW } from "@/lib/order-config";
import { formatMnt, getShopMeta } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Хүргэлт, Цаг & Үйлчилгээний нөхцөл",
  description:
    "Route Catering Mongolia хүргэлтийн журам (1 сая₮+ үнэгүй хүргэлт, Маршал таун 109), захиалгын хугацаа, QPay болон eBarimt.",
};

export default function DeliveryPage() {
  const shop = getShopMeta();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-[#1E3128] p-8 text-[#FAF5EB] sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6A34B]">
          Catering Delivery &amp; Terms
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
          Хүргэлт, <span className="italic text-[#E6A34B]">хугацаа ба төлбөр</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F5F0E3]/82">
          1,000,000₮-с дээш катеринг захиалгыг Улаанбаатар хотод ҮНЭГҮЙ хүргэнэ. 20–30 хүний
          захиалгыг өмнөх оройн 18:00 хүртэл, 50+ хүний захиалгыг багадаа 24–48 цагийн өмнө
          баталгаажуулна.
        </p>
      </div>

      {/* Zones */}
      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {DELIVERY_ZONES.map((zone) => (
          <div
            key={zone.code}
            className="rounded-3xl border border-[#3D5A4C]/14 bg-white p-6 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                {zone.baseFeeMnt === 0 ? (
                  <MapPin className="h-5 w-5 text-[#3D5A4C]" />
                ) : (
                  <Truck className="h-5 w-5 text-[#C87D28]" />
                )}
                <h2 className="font-bold text-[#1E3128]">{zone.nameMn}</h2>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                  zone.baseFeeMnt === 0
                    ? "bg-[#3D5A4C]/12 text-[#3D5A4C]"
                    : "bg-[#C87D28]/15 text-[#9E2F2B]"
                }`}
              >
                {zone.baseFeeMnt === 0 ? "ҮНЭГҮЙ (0₮)" : formatMnt(zone.baseFeeMnt)}
              </span>
            </div>
            <p className="mt-2 text-xs font-semibold text-[#C87D28]">{zone.estimatedTimeMn}</p>
            <p className="mt-2 text-sm text-[#5F544B]">{zone.coverageMn}</p>
          </div>
        ))}
      </section>

      <p className="mt-4 text-xs text-[#5F544B]">
        * Улаанбаатар хот хүргэлт {formatMnt(FREE_DELIVERY_THRESHOLD_MNT)}-с дээш захиалгад{" "}
        <strong>ҮНЭГҮЙ</strong>. Хүргэлтээр авч буй бүх хоол нэг удаагийн зориулалтын саванд
        хүргэгдэнэ.
      </p>

      {/* Official Rules */}
      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#3D5A4C]/14 bg-white p-6">
          <CreditCard className="h-6 w-6 text-[#C87D28]" />
          <h3 className="mt-3 font-display text-2xl font-bold text-[#1E3128]">
            Төлбөр &amp; Захиалга баталгаажуулах
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#5F544B]">
            {shop.paymentPolicy}
          </p>
          <div className="mt-4 rounded-2xl bg-[#FAF5EB] p-4 text-xs">
            <p className="font-bold text-[#1E3128]">{shop.bankTransfer.bankName}</p>
            <p className="mt-1 font-mono text-base font-bold text-[#1B1613]">
              {shop.bankTransfer.accountNumber}
            </p>
            <p className="mt-0.5 text-[#5F544B]">Хүлээн авагч: {shop.bankTransfer.accountName}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#3D5A4C]/14 bg-white p-6">
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-[#9E2F2B]" />
            <FileCheck2 className="h-6 w-6 text-[#3D5A4C]" />
          </div>
          <h3 className="mt-3 font-display text-2xl font-bold text-[#1E3128]">
            Үйлчилгээний нөхцөл &amp; eBarimt
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#5F544B]">
            {shop.termsOfService}
          </p>
        </div>
      </section>

      {/* 7 Statuses */}
      <section className="mt-10 rounded-[2rem] border border-[#3D5A4C]/14 bg-white p-6 sm:p-8">
        <h2 className="font-display text-3xl font-bold text-[#1B1613]">Захиалгын 7 шат</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER_STATUS_FLOW.filter((s) => s.stepIndex > 0).map((s) => (
            <div key={s.code} className="rounded-2xl bg-[#FAF5EB] p-4">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-[#E6A34B]">
                {s.stepIndex}
              </span>
              <h3 className="mt-2 text-sm font-bold text-[#1E3128]">{s.labelMn}</h3>
              <p className="mt-1 text-xs text-[#5F544B]">{s.descriptionMn}</p>
            </div>
          ))}
        </div>

        <div className="mt-7">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-3 text-xs font-bold text-white hover:bg-[#C87D28]"
          >
            <span>Цэс үзэж захиалах</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
