import fs from "node:fs";
import path from "node:path";
import sanitizeHtml from "sanitize-html";

const SHOP_ID = 27772;
const DOMAIN = "routecatering.mn";

const CYRILLIC_MAP = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z",
  и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", ө: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "kh", ц: "ts", ч: "ch",
  ш: "sh", щ: "sh", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

function slugify(name, id) {
  const translit = String(name || "")
    .toLowerCase()
    .split("")
    .map((ch) => CYRILLIC_MAP[ch] ?? ch)
    .join("");
  const base = translit
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "dish"}-${id}`;
}

function cleanHtmlToText(html) {
  if (!html) return "";
  const withBreaks = String(html)
    .replace(/<\/(p|div|li|br|h[1-6])>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n");
  const stripped = sanitizeHtml(withBreaks, { allowedTags: [], allowedAttributes: {} });
  return stripped
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseImages(raw) {
  if (!raw) return [];
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((item) => (typeof item === "string" ? item : item?.url))
    .filter((u) => typeof u === "string" && u.startsWith("http"));
}

function parseOptions(raw) {
  if (!raw) return [];
  let parsed = raw;
  if (typeof raw === "string") {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .map((opt) => ({
      name: String(opt?.name || opt?.title || "").trim(),
      values: Array.isArray(opt?.values)
        ? opt.values.map((v) => String(v?.name || v || "").trim()).filter(Boolean)
        : [],
    }))
    .filter((o) => o.name && o.values.length > 0);
}

function flattenCategories(nodes) {
  const out = [];
  for (const node of nodes || []) {
    if (node.status && node.status !== "enabled") continue;
    out.push({
      id: Number(node.id),
      name: String(node.name || "").trim(),
      parentId: node.parent_id ? Number(node.parent_id) : null,
      level: Number(node.level ?? 0),
      children: flattenCategories(node.children || []),
    });
  }
  return out;
}

function buildCategoryIndex(roots) {
  const map = new Map();
  function walk(n) {
    map.set(n.id, n);
    for (const c of n.children || []) walk(c);
  }
  for (const r of roots) walk(r);
  return map;
}

function classifyCourse(categoryIds, name) {
  const ids = new Set(categoryIds);
  const lower = String(name || "").toLowerCase();

  if (
    lower.includes("family set") ||
    ids.has(265497) ||
    ids.has(303762) ||
    ids.has(303763) ||
    ids.has(303764) ||
    ids.has(303765) ||
    lower.includes("platter")
  ) {
    return "family-sets";
  }
  if (
    ids.has(233445) ||
    ids.has(233532) ||
    ids.has(233533) ||
    ids.has(233534) ||
    ids.has(233537) ||
    ids.has(300038) ||
    lower.includes("багц") ||
    lower.includes("хурал") ||
    lower.includes("new year set")
  ) {
    return "event-packages";
  }
  if (
    ids.has(264891) ||
    ids.has(271192) ||
    ids.has(271193) ||
    ids.has(271194) ||
    ids.has(271195) ||
    lower.includes("cake") ||
    lower.includes("tart") ||
    lower.includes("pudding") ||
    lower.includes("fruit cup") ||
    lower.includes("brownie")
  ) {
    return "desserts";
  }
  if (
    ids.has(264890) ||
    ids.has(264897) ||
    ids.has(264898) ||
    ids.has(264899) ||
    ids.has(264900) ||
    lower.includes("bite") ||
    lower.includes("canap") ||
    lower.includes("bruschetta") ||
    lower.includes("wrap") ||
    lower.includes("skewer") ||
    lower.includes("wellington") ||
    lower.includes("cheese")
  ) {
    return "canapes";
  }
  if (
    ids.has(263322) ||
    ids.has(263323) ||
    ids.has(264901) ||
    ids.has(264902) ||
    ids.has(264903) ||
    lower.includes("salad") ||
    lower.includes("салад")
  ) {
    return "salads";
  }
  if (
    ids.has(264889) ||
    ids.has(264905) ||
    ids.has(264906) ||
    ids.has(264907) ||
    lower.includes("soup") ||
    lower.includes("шөл")
  ) {
    return "soups";
  }
  return "main-courses";
}

function inferSensoryNote(courseKey, name) {
  const lower = String(name || "").toLowerCase();
  if (lower.includes("lamb")) return "Розмарин, шарсан сармис, зөөлөн гал дээр жигнэсэн анхилуун хонины гуя";
  if (lower.includes("mixed meat")) return "Шаржигнуур гадна хальстай, анхилуун өвсөөр амталсан тансаг махны таваг";
  if (lower.includes("beef fillet") || lower.includes("wellington")) return "Шүүслэг үхрийн гол мах, цөцгийн тосны үнэр ба алтлаг жигнэмэг";
  if (lower.includes("salmon")) return "Цитрус, ногоон өвсөөр амталсан зөөлөн шинэхэн яргай загас";
  if (lower.includes("cheese platter")) return "Бяслаг, хатаасан мах, шинэ жимс, оливын тансаг хослол";
  if (lower.includes("chicken")) return "Алтлаг шаргал хайрстай, ургамлын цөцгийн тосонд шарсан тахиа";
  if (lower.includes("duck")) return "Утсан нугасны гүн амт, зөөлөн ногооны тэнцвэртэй хослол";
  if (lower.includes("brie") || lower.includes("prosciutto")) return "Хайлмаг Бри бяслаг, Итали прошутто ба чихэрлэг жимсний амт";
  if (lower.includes("brownie") || lower.includes("cake") || lower.includes("tart")) {
    return "Гар аргаар жигнэсэн шинэхэн шоколад, жимс, зөөлөн кремний тансаг үнэр";
  }
  if (courseKey === "soups") return "Халуун уур савссан, цөцгийтэй зөөлөн зутан шөл";
  if (courseKey === "salads") return "Шаржигнуур шинэхэн ногоо, тогоочийн гарын соустай салад";
  if (courseKey === "event-packages") return "Арга хэмжээ, хурал уулзалтад бүрэн нийцсэн тогоочийн тусгай багц";
  if (courseKey === "canapes") return "Хүлээн авалтын ширээг чимэх нэг хазалтын тансаг канапе зууш";
  return "Тогоочийн шинэхэн бэлтгэсэн халуун амт, анхилуун үнэртэй зоог";
}

function inferServingTag(courseKey, name, price) {
  const lower = String(name || "").toLowerCase();
  if (lower.includes("family") || lower.includes("platter") || price >= 180000) return "6–10 хүний ширээ";
  if (courseKey === "event-packages") return "1 хүний багц үнэ";
  if (courseKey === "canapes") return "Хөнгөн зууш · 1 порц";
  if (courseKey === "desserts") return "Амттан · 1 порц";
  if (courseKey === "soups") return "Халуун шөл · 1 аяга";
  if (courseKey === "salads") return "Шинэ салад · 1 порц";
  return "Үндсэн халуун хоол";
}

async function run() {
  console.log(`[import] Fetching Route Catering (${DOMAIN}, shop #${SHOP_ID})...`);
  const shopRes = await fetch(
    `https://api.zochil.io/v3/storefront/shops/by-domain/${DOMAIN}`,
    { signal: AbortSignal.timeout(20000) }
  ).then((r) => r.json());

  const shop = shopRes?.data?.shop;
  if (!shop) throw new Error("Failed to load routecatering.mn shop metadata");

  const categories = flattenCategories(shopRes?.data?.categories || []);
  const catIndex = buildCategoryIndex(categories);

  let page = 1;
  const rawProducts = [];
  while (page <= 40) {
    const r = await fetch(
      `https://api.zochil.io/v3/storefront/products/by-shop/${SHOP_ID}?page=${page}&limit=100`,
      { signal: AbortSignal.timeout(20000) }
    ).then((x) => x.json());
    const list = r?.data || [];
    if (!Array.isArray(list) || list.length === 0) break;
    rawProducts.push(...list);
    if (list.length < 20) break;
    page++;
  }

  console.log(`[import] Fetched ${rawProducts.length} live dishes across ${page} pages.`);

  const products = rawProducts.map((p) => {
    const id = Number(p.id);
    const price = Math.round(Number(p.price || 0));
    const rawSale = p.sale_price ?? p.sale_discount_price ?? p.sale_campaign_price ?? null;
    const salePrice =
      rawSale !== null && Number(rawSale) > 0 && Number(rawSale) < price
        ? Math.round(Number(rawSale))
        : null;
    const discountPercent =
      salePrice !== null ? Math.round(((price - salePrice) / price) * 100) : null;

    const images = parseImages(p.images);
    const categoryIds =
      Array.isArray(p.category_ids) && p.category_ids.length > 0
        ? p.category_ids.map(Number).filter((x) => x > 0)
        : p.category_id
          ? [Number(p.category_id)]
          : [233549];

    const specificCats = categoryIds.filter((cid) => cid !== 233549 && cid !== 233445);
    const primaryCatId = specificCats[0] ?? categoryIds[0] ?? 263319;
    const catInfo = catIndex.get(primaryCatId);

    const courseKey = classifyCourse(categoryIds, p.name);
    const rawShort = cleanHtmlToText(p.short_description || "");
    const rawDesc = cleanHtmlToText(p.description || "");
    const sensoryNote = inferSensoryNote(courseKey, p.name);

    return {
      id,
      slug: slugify(p.name, id),
      name: String(p.name || "").replace(/\s+/g, " ").trim(),
      sku: String(p.sku || `RC-${id}`).trim(),
      categoryId: primaryCatId,
      categoryIds,
      categoryName: catInfo?.name || "Катеринг меню",
      courseKey,
      sensoryNote,
      servingTag: inferServingTag(courseKey, p.name, price),
      price,
      salePrice,
      discountPercent,
      currency: "MNT",
      images,
      shortDescription: rawShort || sensoryNote,
      description: rawDesc || rawShort || sensoryNote,
      options: parseOptions(p.options),
      isFeatured:
        Boolean(p.featured) ||
        [876833, 738578, 738587, 738581, 738570, 737937, 738079, 738163].includes(id),
      isOnSale: salePrice !== null,
      createdAt: p.created_at || new Date().toISOString(),
      updatedAt: p.updated_at || new Date().toISOString(),
    };
  });

  const bankInfo = Array.isArray(shop.qpay2_bank) && shop.qpay2_bank[0] ? shop.qpay2_bank[0] : null;

  const catalog = {
    importedAt: new Date().toISOString(),
    sourceDomain: DOMAIN,
    sourceShopId: SHOP_ID,
    shop: {
      name: "Route Catering",
      companyName: "Рөүт Катеринг ХХК",
      taglineMn: "Амт ба Үнэрийн Төгс Зохицол · Хурал, Хүлээн Авалт & Гэр Бүлийн Зоог",
      description: cleanHtmlToText(shop.description || "Telegram, WhatsApp, Viber: 80303355"),
      logo: "/images/routecatering-logo.png",
      remoteLogo: shop.logo || null,
      phone: String(shop.phone || "80303355").trim(),
      email: String(shop.email || "Batjargal@route.mn").trim(),
      address: String(shop.address || "Маршал таун хотхон - 109 байр").trim(),
      facebookUrl: shop.facebook_url || "https://www.facebook.com/CateringByRoute",
      instagramUrl: shop.instagram_url || "https://www.instagram.com/catering.ub/",
      paymentPolicy: cleanHtmlToText(shop.payment_rule || ""),
      deliveryPolicy: cleanHtmlToText(shop.delivery_rule || ""),
      termsOfService: cleanHtmlToText(shop.terms_of_service || ""),
      freeDeliveryThresholdMnt: 1000000,
      hasQpayReference: Boolean(shop.has_qpay),
      bankTransfer: bankInfo
        ? {
            bankName: "Хаан Банк",
            bankCode: String(bankInfo.account_bank_code || "050000"),
            accountNumber: String(bankInfo.account_number || "5121072325"),
            accountName: String(bankInfo.account_name || "Дугарсүрэн Батжаргал"),
          }
        : {
            bankName: "Хаан Банк",
            bankCode: "050000",
            accountNumber: "5121072325",
            accountName: "Дугарсүрэн Батжаргал",
          },
    },
    categories,
    products,
  };

  const outPath = path.join(process.cwd(), "src", "data", "catalog.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2), "utf8");

  const missingImages = products.filter((p) => p.images.length === 0).length;
  console.log(
    `[import] Saved ${products.length} dishes, ${categories.length} root menus (missingImages=${missingImages}) -> ${outPath}`
  );
}

run().catch((err) => {
  console.error("[import] FAILED:", err);
  process.exit(1);
});
