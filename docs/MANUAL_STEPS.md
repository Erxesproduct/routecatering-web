# Manual Steps — Route Catering (`routecatering.mn`)

The `erxes (3.0)` workspace for **Route Catering** (`Рөүт Катеринг ХХК`) is currently `NOT SET`. Complete the following admin steps once the erxes 3.0 workspace and live merchant credentials are provisioned:

## 1. Provision erxes 3.0 Workspace & Custom Domain
- Create/provision the **Route Catering** erxes 3.0 workspace.
- Set `ERXES_API_URL` and `ERXES_APP_TOKEN` in **Vercel Project Settings → Environment Variables**.
- Connect custom domain `routecatering.mn`.

## 2. QPay v2 Payment Setup (`[1.2]`)
- **Admin path:** `Settings → Payments → QPay`
- Configure live QPay v2 merchant credentials (verified `has_qpay: true` on `routecatering.mn`, settlement Хаан Банк `5121072325` · `Дугарсүрэн Батжаргал`).
- Set Vercel environment variables:
  - `QPAY_BASE_URL=https://merchant.qpay.mn/v2`
  - `QPAY_USERNAME`
  - `QPAY_PASSWORD`
  - `QPAY_INVOICE_CODE`
  - `QPAY_CALLBACK_URL=https://routecatering.mn/api/payments/qpay/callback`

## 3. eBarimt PosAPI 3.0 Setup (`[1.3]`)
- **Admin path:** `Settings → Integrations → eBarimt (PosAPI)`
- Set Vercel environment variables: `EBARIMT_POSAPI_URL`, `EBARIMT_MERCHANT_TIN`, `EBARIMT_BRANCH_NO`, `EBARIMT_DISTRICT_CODE`.

## 4. Delivery Zones, Fees & Order Statuses (`[1.4]`)
- **Admin path:** `Settings → e-Commerce → Delivery Zones & Order Statuses`
- Mirror Route Catering's published catering delivery & pickup rules:
  - **Улаанбаатар хот хүргэлт (`ub_catering_delivery`):** `1,000,000₮+` захиалгад **ҮНЭГҮЙ (0₮)**; 1,000,000₮-с доош дүнд `30,000₮` эсвэл Маршал таун 109-өөс өөрөө авах (нэг удаагийн зориулалтын саванд)
  - **Бүрэн ширээ засалттай катеринг (`ub_full_setup`):** `150,000₮` (1,000,000₮+ дээр ширээ засалт, баг томилох нөхцөлтэй)
  - **Маршал таун хотхон 109 байр — Өөрөө авах (`pickup_marshall_town`):** `0₮` (бүх үнийн дүнд боломжтой)
- Mirror the 7 order statuses:
  `pending_payment` → `payment_verified` → `chef_preparing` → `plating_packing` → `en_route` → `delivered` / `cancelled`.

## 5. Production Smoke Test (`[1.5]`)
- After setting live QPay and PosAPI 3.0 credentials, place a live 100₮ checkout to confirm live QR rendering, callback settlement, and real DDTD/lottery issuance.
