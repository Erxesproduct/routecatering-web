import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Facebook,
  Flame,
  Instagram,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  COURSE_META,
  EVENT_PRESETS,
  getAllProducts,
  getCourseCount,
  getFeaturedDishes,
  getProductById,
  getShopMeta,
} from "@/lib/catalog";
import { SensoryFeastHero } from "@/components/SensoryFeastHero";
import { DishCard } from "@/components/DishCard";
import { EventMenuPlanner, type HydratedEventPreset } from "@/components/EventMenuPlanner";
import type { Product } from "@/lib/types";

export default function HomePage() {
  const shop = getShopMeta();
  const allProducts = getAllProducts();
  const featured = getFeaturedDishes();

  // 4 irresistible mouthwatering signature dishes for the Chef's Tasting Board
  const spotConfigs = [
    { id: 738578, aromaTag: "Шарсан мах & Розмарин", accentHex: "#9E2F2B" },
    { id: 876833, aromaTag: "Бяслаг & Прошутто", accentHex: "#C87D28" },
    { id: 737937, aromaTag: "Алтлаг Beef Wellington", accentHex: "#3D5A4C" },
    { id: 738163, aromaTag: "Шинэхэн Брауни & Жимс", accentHex: "#6B3A2A" },
  ];
  const spots = spotConfigs
    .map((s) => {
      const product = getProductById(s.id);
      return product ? { ...s, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const familyFeasts = allProducts.filter((p) => p.courseKey === "family-sets").slice(0, 4);
  const canapes = allProducts.filter((p) => p.courseKey === "canapes").slice(0, 8);
  const desserts = allProducts.filter((p) => p.courseKey === "desserts").slice(0, 4);

  const hydratedPresets: HydratedEventPreset[] = EVENT_PRESETS.map((preset) => ({
    ...preset,
    products: preset.productIds
      .map((id) => getProductById(id))
      .filter((p): p is Product => Boolean(p)),
  }));

  return (
    <div className="bg-[#FAF5EB]">
      {/* 1. Sensory Candlelit Feast Hero + Chef's Tasting Board */}
      <SensoryFeastHero spots={spots} totalDishes={allProducts.length} />

      {/* 2. Course Menu Directory (7 Culinary Chapters) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C87D28]">
              Seven Culinary Chapters
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#1B1613] sm:text-5xl">
              Таны ширээний <span className="italic text-[#1E3128]">амтлаг цэс</span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#3D5A4C]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#1E3128] hover:border-[#C87D28] hover:text-[#9E2F2B] transition-colors"
          >
            <span>Бүх {allProducts.length} хоолыг үзэх</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COURSE_META.slice(0, 4).map((course) => {
            const count = getCourseCount(course.key);
            const cover = allProducts.find((p) => p.courseKey === course.key && p.images.length > 0);
            return (
              <Link
                key={course.key}
                href={`/shop?course=${course.key}`}
                className="dish-card group relative overflow-hidden rounded-3xl border border-[#3D5A4C]/12 bg-[#1B1613]"
              >
                <div className="aspect-[4/4.3] w-full overflow-hidden">
                  {cover && (
                    <img
                      src={cover.images[0]}
                      alt={course.titleMn}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-88 transition-transform duration-700 group-hover:scale-110"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14100D]/92 via-[#14100D]/30 to-transparent" />
                </div>
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
                      {course.eyebrowEn}
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                      {count} төрөл
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold leading-snug">
                    {course.titleMn}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#F5F0E3]/78">{course.subtitleMn}</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Secondary 3 Course Pills */}
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {COURSE_META.slice(4).map((course) => {
            const count = getCourseCount(course.key);
            const cover = allProducts.find((p) => p.courseKey === course.key && p.images.length > 0);
            return (
              <Link
                key={course.key}
                href={`/shop?course=${course.key}`}
                className="dish-card group flex items-center gap-4 rounded-3xl border border-[#3D5A4C]/12 bg-white p-3.5"
              >
                {cover && (
                  <img
                    src={cover.images[0]}
                    alt={course.titleMn}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C87D28]">
                    {count} хоол
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#1B1613] group-hover:text-[#9E2F2B]">
                    {course.titleMn}
                  </h3>
                  <p className="line-clamp-1 text-xs text-[#5F544B]">{course.subtitleMn}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#3D5A4C] transition-transform group-hover:translate-x-1" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Family Feasts & Roasting Table */}
      <section className="bg-[#1E3128] py-16 text-[#FAF5EB] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C87D28]/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E6A34B]">
                <Flame className="h-3.5 w-3.5" />
                <span>Hot From The Oven</span>
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
                Шарах шүүгээнээс дөнгөж гарсан{" "}
                <span className="italic text-[#E6A34B]">гэр бүлийн зоогууд</span>
              </h2>
            </div>
            <Link
              href="/shop?course=family-sets"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold text-white hover:border-[#E6A34B] hover:text-[#E6A34B]"
            >
              <span>Бүх Family Set үзэх</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {(familyFeasts.length > 0 ? familyFeasts : featured.slice(0, 4)).map((dish) => (
              <DishCard key={dish.id} product={dish} badge="Халуун зоог" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive Event & Guest Count Planner */}
      <EventMenuPlanner presets={hydratedPresets} />

      {/* 5. Artisan Canapé & Finger Food Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9E2F2B]">
              Artisan Canapé &amp; Finger Food
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#1B1613] sm:text-5xl">
              Нэг хазалтад <span className="italic text-[#1E3128]">дурлуулах канапе зууш</span>
            </h2>
          </div>
          <Link
            href="/shop?course=canapes"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3128] hover:text-[#9E2F2B]"
          >
            <span>Бүх канапе үзэх</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {canapes.map((dish) => (
            <DishCard key={dish.id} product={dish} />
          ))}
        </div>
      </section>

      {/* 6. Patisserie & Sweet Finale */}
      {desserts.length > 0 && (
        <section className="border-t border-[#3D5A4C]/12 bg-white/75 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8C3A4B]">
                  Handcrafted Patisserie
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#1B1613] sm:text-5xl">
                  Амтлаг төгсгөл — <span className="italic text-[#8C3A4B]">тарт ба бялуу</span>
                </h2>
              </div>
              <Link
                href="/shop?course=desserts"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3128] hover:text-[#8C3A4B]"
              >
                <span>Бүх амттан үзэх</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              {desserts.map((dish) => (
                <DishCard key={dish.id} product={dish} badge="Шинэхэн жигнэсэн" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Marshall Town Kitchen Atelier & Direct Contact */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid overflow-hidden rounded-[2rem] border border-[#3D5A4C]/15 bg-white shadow-xl lg:grid-cols-12">
          <div className="relative min-h-[260px] lg:col-span-6">
            <img
              src="/images/buffet-atelier.jpg"
              alt="Route Catering — Хүлээн авалтын ширээний засалт"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#1E3128]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E3128]">
              <Sparkles className="h-3.5 w-3.5 text-[#C87D28]" />
              <span>Route Catering Atelier · Улаанбаатар</span>
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#1B1613] sm:text-4xl">
              Таны арга хэмжээнд зориулж шинэхэн бэлтгэнэ
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F544B]">
              20–30 хүний захиалгыг өмнөх оройн 18:00 хүртэл, 50+ хүний арга хэмжээг багадаа 24–48
              цагийн өмнө баталгаажуулна. Төлбөр баталгаажсаны дараа манай баг тухайн өдрийн өглөө
              бүх орцыг шинээр бэлтгэн халуунаар нь хүргэнэ.
            </p>

            <div className="mt-5 space-y-2.5 text-sm text-[#1B1613]">
              <p className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#C87D28]" />
                <span>{shop.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#1E3128]" />
                <span>{shop.phone} (Telegram, WhatsApp, Viber)</span>
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-6 py-3 text-xs font-bold text-white hover:bg-[#C87D28] transition-colors"
              >
                <span>Захиалга өгөх</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={shop.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#3D5A4C]/25 px-4 py-3 text-xs font-bold text-[#1E3128] hover:border-[#C87D28]"
              >
                <Instagram className="h-4 w-4 text-[#C87D28]" />
                <span>@catering.ub</span>
              </a>
              <a
                href={shop.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#3D5A4C]/25 px-4 py-3 text-xs font-bold text-[#1E3128] hover:border-[#1E3128]"
              >
                <Facebook className="h-4 w-4" />
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>

        {/* 3 Service Guarantees */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-3.5 rounded-3xl border border-[#3D5A4C]/12 bg-white p-5">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#C87D28]" />
            <div>
              <h3 className="text-sm font-bold text-[#1E3128]">1,000,000₮+ Үнэгүй хүргэлт</h3>
              <p className="mt-1 text-xs text-[#5F544B]">
                1 сая төгрөгөөс дээш захиалгыг УБ хотод үнэгүй хүргэнэ; доош дүнг Маршал таун 109-өөс өөрөө авч болно.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-3xl border border-[#3D5A4C]/12 bg-white p-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#9E2F2B]" />
            <div>
              <h3 className="text-sm font-bold text-[#1E3128]">Цаг яг баримтлах үйлчилгээ</h3>
              <p className="mt-1 text-xs text-[#5F544B]">
                Вэбсайт дээр сонгосон өдөр, цагийн дагуу нэг удаагийн зориулалтын саванд халуунаар хүргэнэ.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 rounded-3xl border border-[#3D5A4C]/12 bg-white p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3D5A4C]" />
            <div>
              <h3 className="text-sm font-bold text-[#1E3128]">QPay &amp; Байгууллагын eBarimt</h3>
              <p className="mt-1 text-xs text-[#5F544B]">
                Хувь хүн болон байгууллагын (7 оронтой РД) НӨАТ-ийн баримттай, QPay ба шилжүүлгээр төлөх боломжтой.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
