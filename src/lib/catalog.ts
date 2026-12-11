import rawCatalog from "@/data/catalog.json";
import type { CatalogData, CategoryNode, CourseKey, Product, ShopMeta } from "@/lib/types";

export const catalog = rawCatalog as unknown as CatalogData;

export function getShopMeta(): ShopMeta {
  return catalog.shop;
}

export function getCategories(): CategoryNode[] {
  return catalog.categories;
}

export function getAllProducts(): Product[] {
  return catalog.products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return catalog.products.find((p) => p.slug === slug);
}

export function getProductById(id: number): Product | undefined {
  return catalog.products.find((p) => p.id === id);
}

export function getEffectivePrice(product: Product): number {
  return product.salePrice !== null && product.salePrice < product.price
    ? product.salePrice
    : product.price;
}

export function formatMnt(amount: number): string {
  return `${Math.round(amount).toLocaleString("en-US")}₮`;
}

export function getFeaturedDishes(): Product[] {
  const featured = catalog.products.filter((p) => p.isFeatured && p.images.length > 0);
  return featured.length >= 6 ? featured : catalog.products.slice(0, 8);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return catalog.products
    .filter((p) => p.id !== product.id && p.courseKey === product.courseKey && p.images.length > 0)
    .slice(0, limit);
}

export interface CourseMeta {
  key: CourseKey;
  titleMn: string;
  subtitleMn: string;
  eyebrowEn: string;
  accentHex: string;
  surfaceHex: string;
}

export const COURSE_META: CourseMeta[] = [
  {
    key: "family-sets",
    titleMn: "Гэр Бүлийн & Махны Зоог",
    subtitleMn: "Хонины бүтэн гуя, үхрийн гол мах, яргай загас & Mixed Meat Platter",
    eyebrowEn: "SIGNATURE FEASTS",
    accentHex: "#9E2F2B",
    surfaceHex: "#F9EFEA",
  },
  {
    key: "event-packages",
    titleMn: "Арга Хэмжээ & Хурал Багц",
    subtitleMn: "Оффис хурал, кофе брейк, буффет, төрсөн өдөр ба хүлээн авалт",
    eyebrowEn: "EVENT PACKAGES",
    accentHex: "#3D5A4C",
    surfaceHex: "#EEF3F0",
  },
  {
    key: "canapes",
    titleMn: "Хөнгөн Зууш & Канапе",
    subtitleMn: "Mini Beef Wellington, Бри бяслагтай брускетта, утсан нугас & Cheese Platter",
    eyebrowEn: "ARTISAN CANAPÉS",
    accentHex: "#C87D28",
    surfaceHex: "#FBF4E8",
  },
  {
    key: "main-courses",
    titleMn: "Үндсэн Халуун Хоол",
    subtitleMn: "Үхэр, хонь, тахиа, гахай, далайн бүтээгдэхүүн ба веган сонголт",
    eyebrowEn: "MAIN COURSES",
    accentHex: "#6B3A2A",
    surfaceHex: "#F6EFE9",
  },
  {
    key: "salads",
    titleMn: "Шинэ Салад",
    subtitleMn: "Шаржигнуур ногоо, стейк ба далайн гаралтай тогоочийн салад",
    eyebrowEn: "FRESH SALADS",
    accentHex: "#49735B",
    surfaceHex: "#EFF5F1",
  },
  {
    key: "soups",
    titleMn: "Халуун Зутан Шөл",
    subtitleMn: "Уур савссан анхилуун цөцгийтэй болон үхэр, тахианы шөл",
    eyebrowEn: "WARM SOUPS",
    accentHex: "#B56A24",
    surfaceHex: "#FAF2E7",
  },
  {
    key: "desserts",
    titleMn: "Амттан & Патиссери",
    subtitleMn: "Лимон тарт, жимстэй тарт, шоколадтай брауни & чиа пудинг",
    eyebrowEn: "PATISSERIE",
    accentHex: "#8C3A4B",
    surfaceHex: "#F8EFF1",
  },
];

export function getCourseMeta(key: CourseKey): CourseMeta {
  return COURSE_META.find((c) => c.key === key) ?? COURSE_META[0];
}

export function getCourseCount(key: CourseKey): number {
  return catalog.products.filter((p) => p.courseKey === key).length;
}

export interface EventPreset {
  id: string;
  titleMn: string;
  subtitleMn: string;
  accentHex: string;
  backdropImage: string;
  descriptionMn: string;
  productIds: number[];
  recommendedGuests: number;
}

export const EVENT_PRESETS: EventPreset[] = [
  {
    id: "home-banquet",
    titleMn: "Гэр Бүлийн Баярын Ширээ",
    subtitleMn: "8–12 хүний халуун зоог",
    accentHex: "#9E2F2B",
    backdropImage: "/images/hero-feast.jpg",
    descriptionMn:
      "Розмаринтай хонины бүтэн гуя, Mixed Meat Platter, бяслагны таваг болон жимстэй брауни — баярын ширээг бүрэн дүүргэх амт ба үнэрийн төгс сонголт.",
    productIds: [738578, 738587, 876833, 738163],
    recommendedGuests: 10,
  },
  {
    id: "executive-cocktail",
    titleMn: "Бизнес Хүлээн Авалт & Коктейль",
    subtitleMn: "20–50 хүний канапе ширээ",
    accentHex: "#3D5A4C",
    backdropImage: "/images/buffet-atelier.jpg",
    descriptionMn:
      "Алтлаг Mini Beef Wellington, Cranberry Brie Prosciutto Bruschetta, Roast Salmon Canapé болон Watermelon Brie — зочдын нүдийг хужирлах тансаг зууш.",
    productIds: [737937, 738079, 738014, 738030],
    recommendedGuests: 30,
  },
  {
    id: "office-conference",
    titleMn: "Оффис Хурал & Кофе Брейк",
    subtitleMn: "15–40 хүний хурлын меню",
    accentHex: "#C87D28",
    backdropImage: "/images/buffet-atelier.jpg",
    descriptionMn:
      "Хурлын завсарлагаанд төгс тохирох салад-хөнгөн зуушны багц, лимон тарт, гүзээлзгэнэтэй чиа пудинг болон шинэ жимсний аяга.",
    productIds: [738286, 738170, 738185, 738180],
    recommendedGuests: 20,
  },
  {
    id: "newyear-gala",
    titleMn: "Шинэ Жил & Онцгой Ойн Зоог",
    subtitleMn: "20–60 хүний VIP ширээ",
    accentHex: "#6B3A2A",
    backdropImage: "/images/hero-feast.jpg",
    descriptionMn:
      "Яргай загасны филе, үхрийн гол махны багц, New Year Finger Food багц болон шинэ жимстэй тарт — хамгийн дурсамжтай оройн тансаг зоог.",
    productIds: [738570, 738581, 737339, 738165],
    recommendedGuests: 25,
  },
];
