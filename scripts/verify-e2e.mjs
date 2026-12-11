/**
 * [1.5] End-to-End Verification Script for Route Catering storefront.
 * Boots production Next.js server, verifies all pages & APIs, and runs
 * realistic catering test orders (B2C < 1M paid UB delivery, B2C >= 1M free UB delivery,
 * B2B Marshall Town pickup with 7-digit RD, and invalid RD rejection).
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 3213;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const ROOT = process.cwd();

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok) return;
    } catch {
      // boot still in progress
    }
    await sleep(500);
  }
  throw new Error(`Timed out waiting for Next.js server on ${BASE_URL}`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function main() {
  const catalogPath = path.join(ROOT, "src", "data", "catalog.json");
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  assert(Array.isArray(catalog.products) && catalog.products.length >= 90, "Catalog has >= 90 dishes");

  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT)], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
  });

  server.stderr.on("data", (chunk) => {
    process.stderr.write(`[next] ${chunk}`);
  });

  try {
    await waitForServer();

    const firstDish = catalog.products[0];
    const lastDish = catalog.products[catalog.products.length - 1];
    const pages = [
      "/",
      "/shop",
      "/delivery",
      "/wishlist",
      "/cart",
      "/checkout",
      "/orders",
      "/account",
      `/products/${firstDish.slug}`,
      `/products/${lastDish.slug}`,
    ];

    for (const p of pages) {
      const res = await fetch(`${BASE_URL}${p}`);
      assert(res.status === 200, `GET ${p} returned ${res.status}`);
      const html = await res.text();
      assert(html.includes("Route Catering") || html.includes("routecatering"), `Page ${p} has Route Catering branding`);
    }
    console.log(`[OK] Verified ${pages.length} storefront routes (HTTP 200)`);

    // Verify API GET endpoints
    for (const ep of ["/api/payments/qpay", "/api/ebarimt", "/api/orders"]) {
      const res = await fetch(`${BASE_URL}${ep}`);
      assert(res.status === 200, `GET ${ep} returned ${res.status}`);
    }
    console.log("[OK] Verified QPay, eBarimt, and Orders config APIs");

    // Pick a ~300,000 MNT Family Set (e.g., 738578) and a small bite (~8,900 MNT)
    const familySet =
      catalog.products.find((p) => p.id === 738578) ||
      catalog.products.find((p) => p.price >= 200000) ||
      catalog.products[0];
    const biteDish =
      catalog.products.find((p) => p.id === 737937) ||
      catalog.products.find((p) => p.price > 0 && p.price <= 20000) ||
      catalog.products[1];

    // Test 1: B2C UB delivery below 1,000,000 MNT -> 30,000 MNT fee
    const order1Res = await fetch(`${BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          { productId: familySet.id, quantity: 1 },
          { productId: biteDish.id, quantity: 10 },
        ],
        deliveryZone: "ub_catering_delivery",
        paymentMethod: "qpay",
        ebarimtType: "individual",
        eventDate: "2026-12-15",
        eventTime: "18:30",
        guestCount: 12,
        customer: {
          fullName: "Тест Зочин",
          phone: "99112233",
          email: "guest@routecatering.mn",
          district: "Хан-Уул дүүрэг",
          addressLine: "Зайсан, 11-р хороо, 45 байр",
        },
      }),
    });
    assert(order1Res.status === 201, `Order 1 returned ${order1Res.status}`);
    const { order: o1 } = await order1Res.json();
    assert(o1.orderNumber.startsWith("RC-"), "Order number prefix is RC-");
    assert(o1.deliveryFeeMnt === 30000, `Expected 30,000 MNT fee below 1M, got ${o1.deliveryFeeMnt}`);
    assert(!o1.freeDeliveryApplied, "Free delivery should not apply below 1M");
    assert(Boolean(o1.qpayInvoice?.invoiceId), "QPay invoice generated");
    assert(Boolean(o1.ebarimt?.ddtd), "eBarimt DDTD generated");
    console.log(`[OK] Test Order 1 (B2C <1M UB): ${o1.orderNumber} · Total ${o1.totalMnt} MNT · Fee ${o1.deliveryFeeMnt}`);

    // Test 2: B2C UB delivery >= 1,000,000 MNT -> FREE delivery (0 MNT)
    const order2Res = await fetch(`${BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: familySet.id, quantity: 4 }],
        deliveryZone: "ub_catering_delivery",
        paymentMethod: "qpay",
        ebarimtType: "individual",
        eventDate: "2026-12-18",
        eventTime: "12:00",
        guestCount: 35,
        customer: {
          fullName: "Оффис Хүлээн Авалт",
          phone: "88119900",
          district: "Сүхбаатар дүүрэг",
          addressLine: "Шангри-Ла оффис 12 давхар",
        },
      }),
    });
    assert(order2Res.status === 201, `Order 2 returned ${order2Res.status}`);
    const { order: o2 } = await order2Res.json();
    assert(o2.subtotalMnt >= 1000000, "Order 2 subtotal >= 1,000,000 MNT");
    assert(o2.deliveryFeeMnt === 0 && o2.freeDeliveryApplied, "Order 2 qualifies for FREE UB delivery");
    console.log(`[OK] Test Order 2 (B2C >=1M FREE UB): ${o2.orderNumber} · Total ${o2.totalMnt} MNT · Fee 0`);

    // Test 3: B2B Marshall Town pickup with valid 7-digit RD -> 0 MNT fee & Bank Transfer
    const order3Res = await fetch(`${BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: familySet.id, quantity: 2 }],
        deliveryZone: "pickup_marshall_town",
        paymentMethod: "bank_transfer",
        ebarimtType: "organization",
        companyRegister: "5432109",
        companyName: "Эрксис Монгол ХХК",
        eventDate: "2026-12-20",
        eventTime: "14:00",
        guestCount: 20,
        customer: {
          fullName: "Тэрбиш",
          phone: "80303355",
          district: "Хан-Уул дүүрэг · Маршал таун 109 байр",
          addressLine: "Маршал таун 109 байр (өөрөө авах)",
        },
      }),
    });
    assert(order3Res.status === 201, `Order 3 returned ${order3Res.status}`);
    const { order: o3 } = await order3Res.json();
    assert(o3.deliveryFeeMnt === 0, "Marshall Town pickup fee is 0 MNT");
    assert(o3.ebarimt.type === "organization", "eBarimt type is organization");
    assert(o3.ebarimt.companyRegister === "5432109", "eBarimt companyRegister preserved");
    assert(!o3.qpayInvoice, "Bank transfer should not create QPay invoice");
    console.log(`[OK] Test Order 3 (B2B Marshall Pickup): ${o3.orderNumber} · RD ${o3.ebarimt.companyRegister}`);

    // Test 4: Invalid 5-digit company register rejected with 400
    const badRes = await fetch(`${BASE_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: biteDish.id, quantity: 5 }],
        deliveryZone: "ub_catering_delivery",
        paymentMethod: "qpay",
        ebarimtType: "organization",
        companyRegister: "12345",
        customer: {
          fullName: "Буруу РД",
          phone: "99001122",
          addressLine: "УБ",
        },
      }),
    });
    assert(badRes.status === 400, `Expected 400 for invalid RD, got ${badRes.status}`);
    console.log("[OK] Test 4 (Invalid 5-digit B2B RD rejected with HTTP 400)");

    console.log("\nALL ROUTE CATERING E2E CHECKS PASSED.");
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
