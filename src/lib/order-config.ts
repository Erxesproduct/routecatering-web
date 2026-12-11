import type { DeliveryZoneCode, OrderStatusCode } from "@/lib/types";

export const FREE_DELIVERY_THRESHOLD_MNT = 1000000;

export interface DeliveryZoneConfig {
  code: DeliveryZoneCode;
  nameMn: string;
  baseFeeMnt: number;
  estimatedTimeMn: string;
  coverageMn: string;
  districts: string[];
}

/**
 * Based on routecatering.mn (Zochil shop #27772):
 * - Free UB catering delivery for orders >= 1,000,000 MNT (in disposable catering trays)
 * - Orders below 1,000,000 MNT: pickup at Marshall Town 109 (0 MNT) or scheduled UB courier (30,000 MNT)
 * - Full buffet/banquet setup service with Route Catering team (150,000 MNT)
 * - Lead time: 20–30 guests by 18:00 prior evening; 50+ guests at least 24–48 hours prior
 */
export const DELIVERY_ZONES: DeliveryZoneConfig[] = [
  {
    code: "ub_catering_delivery",
    nameMn: "Улаанбаатар хот (Катеринг хүргэлт)",
    baseFeeMnt: 30000,
    estimatedTimeMn: "Сонгосон өдөр, цагт нэг удаагийн зориулалтын саванд халуунаар хүргэнэ",
    coverageMn:
      "1,000,000₮-с дээш захиалгад ҮНЭГҮЙ хүргэнэ. 1 сая₮-с доош дүнд хүргэлт 30,000₮ эсвэл Маршал таун 109-өөс өөрөө авах боломжтой.",
    districts: [
      "Хан-Уул дүүрэг",
      "Сүхбаатар дүүрэг",
      "Чингэлтэй дүүрэг",
      "Баянзүрх дүүрэг",
      "Баянгол дүүрэг",
      "Сонгинохайрхан дүүрэг",
    ],
  },
  {
    code: "ub_full_setup",
    nameMn: "Бүрэн ширээ засалт & Багийн үйлчилгээ",
    baseFeeMnt: 150000,
    estimatedTimeMn: "Арга хэмжээ эхлэхээс 1–2 цагийн өмнө ширээ бүрэн засна",
    coverageMn:
      "Хурал, хүлээн авалт, VIP арга хэмжээнд Route Catering баг ирж ширээ засалт, халаагууртай таваглалт хийнэ (48 цагийн өмнө).",
    districts: [
      "Хан-Уул дүүрэг",
      "Сүхбаатар дүүрэг",
      "Чингэлтэй дүүрэг",
      "Баянзүрх дүүрэг",
      "Баянгол дүүрэг",
    ],
  },
  {
    code: "pickup_marshall_town",
    nameMn: "Маршал таун хотхон · 109 байр (Өөрөө авах)",
    baseFeeMnt: 0,
    estimatedTimeMn: "Захиалсан цагтаа халуун, шинэхэн бэлэн болсон байна",
    coverageMn:
      "Маршал таун хотхон 109 байр — Route Catering гал тогооноос хүргэлтийн төлбөргүй (0₮) авах.",
    districts: ["Хан-Уул дүүрэг · Маршал таун 109 байр"],
  },
];

export function getDeliveryZone(code: DeliveryZoneCode): DeliveryZoneConfig {
  return DELIVERY_ZONES.find((z) => z.code === code) ?? DELIVERY_ZONES[0];
}

export function calculateDeliveryFee(
  zoneCode: DeliveryZoneCode,
  subtotalMnt: number
): {
  feeMnt: number;
  freeDeliveryApplied: boolean;
} {
  const zone = getDeliveryZone(zoneCode);
  if (zone.baseFeeMnt === 0) {
    return { feeMnt: 0, freeDeliveryApplied: true };
  }
  if (zoneCode === "ub_catering_delivery" && subtotalMnt >= FREE_DELIVERY_THRESHOLD_MNT) {
    return { feeMnt: 0, freeDeliveryApplied: true };
  }
  return { feeMnt: zone.baseFeeMnt, freeDeliveryApplied: false };
}

export interface OrderStatusMeta {
  code: OrderStatusCode;
  stepIndex: number;
  labelMn: string;
  descriptionMn: string;
}

export const ORDER_STATUS_FLOW: OrderStatusMeta[] = [
  {
    code: "pending_payment",
    stepIndex: 1,
    labelMn: "Төлбөр хүлээгдэж буй",
    descriptionMn: "100% урьдчилсан төлбөр (QPay / шилжүүлэг) төлөгдсөнөөр захиалга баталгаажна.",
  },
  {
    code: "payment_verified",
    stepIndex: 2,
    labelMn: "Захиалга баталгаажсан",
    descriptionMn: "Төлбөр баталгаажлаа. Таны арга хэмжээнд ажиллах багийг томиллоо.",
  },
  {
    code: "chef_preparing",
    stepIndex: 3,
    labelMn: "Гал тогоонд бэлтгэж буй",
    descriptionMn: "Тогоочийн баг шинэхэн орц материалаар хоолнуудаа бэлтгэж эхэллээ.",
  },
  {
    code: "plating_packing",
    stepIndex: 4,
    labelMn: "Таваглаж савлаж буй",
    descriptionMn: "Зориулалтын дулаан баригч болон катерингийн саванд нямбай савлаж байна.",
  },
  {
    code: "en_route",
    stepIndex: 5,
    labelMn: "Хүргэлт гарсан",
    descriptionMn: "Сонгосон цагт хүргэхээр Маршал таунаас замдаа гарлаа (утас: 8030-3355).",
  },
  {
    code: "delivered",
    stepIndex: 6,
    labelMn: "Хүргэгдсэн",
    descriptionMn: "Таны ширээ бэлэн боллоо. Сайхан зооглоорой!",
  },
  {
    code: "cancelled",
    stepIndex: 0,
    labelMn: "Цуцлагдсан",
    descriptionMn: "Захиалга цуцлагдсан.",
  },
];

export function getOrderStatusMeta(code: OrderStatusCode): OrderStatusMeta {
  return ORDER_STATUS_FLOW.find((s) => s.code === code) ?? ORDER_STATUS_FLOW[0];
}

export function generateOrderNumber(): string {
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  return `RC-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}
