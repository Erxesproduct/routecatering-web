import type { QPayInvoicePreview } from "@/lib/types";

const REQUIRED_QPAY_VARS = [
  "QPAY_USERNAME",
  "QPAY_PASSWORD",
  "QPAY_INVOICE_CODE",
  "QPAY_CALLBACK_URL",
] as const;

export function getQPayRuntimeStatus() {
  const missingEnvVars = REQUIRED_QPAY_VARS.filter((k) => !process.env[k]?.trim());
  const configured = missingEnvVars.length === 0;
  return {
    provider: "QPay v2",
    configured,
    mode: (configured ? "live" : "architecture_preview") as "live" | "architecture_preview",
    requiredEnvVars: [...REQUIRED_QPAY_VARS],
    missingEnvVars,
    erxesAdminPath: "Settings → Payments → QPay",
  };
}

const BANKS = [
  { name: "Khan Bank", description: "Хаан Банк", scheme: "khanbank://q?qPay_QRcode=" },
  { name: "Golomt Bank", description: "Голомт Банк", scheme: "golomtbank://q?qPay_QRcode=" },
  { name: "TDB Online", description: "ХХБ", scheme: "tdbwallet://q?qPay_QRcode=" },
  { name: "State Bank", description: "Төрийн Банк", scheme: "statebank://q?qPay_QRcode=" },
  { name: "XacBank", description: "ХасБанк", scheme: "xacbank://q?qPay_QRcode=" },
  { name: "SocialPay", description: "SocialPay", scheme: "socialpay-payment://q?qPay_QRcode=" },
  { name: "Most Money", description: "Most Money", scheme: "most://q?qPay_QRcode=" },
  { name: "M Bank", description: "М Банк", scheme: "mbank://q?qPay_QRcode=" },
];

export async function createQPayInvoice(input: {
  orderNumber: string;
  amountMnt: number;
  description: string;
  customerPhone: string;
}): Promise<QPayInvoicePreview> {
  const status = getQPayRuntimeStatus();
  const baseUrl = (process.env.QPAY_BASE_URL || "https://merchant.qpay.mn/v2").replace(/\/$/, "");
  const createdAt = new Date().toISOString();

  if (status.configured) {
    const authHeader = `Basic ${Buffer.from(
      `${process.env.QPAY_USERNAME!.trim()}:${process.env.QPAY_PASSWORD!.trim()}`
    ).toString("base64")}`;
    const tokenRes = await fetch(`${baseUrl}/auth/token`, {
      method: "POST",
      headers: { Authorization: authHeader },
      signal: AbortSignal.timeout(15000),
    });
    if (!tokenRes.ok) throw new Error(`QPay auth failed (${tokenRes.status})`);
    const { access_token } = (await tokenRes.json()) as { access_token?: string };
    if (!access_token) throw new Error("QPay access token missing");

    const invRes = await fetch(`${baseUrl}/invoice`, {
      method: "POST",
      headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        invoice_code: process.env.QPAY_INVOICE_CODE!.trim(),
        sender_invoice_no: input.orderNumber,
        invoice_receiver_code: input.customerPhone || "guest",
        invoice_description: input.description,
        amount: Math.round(input.amountMnt),
        callback_url: `${process.env.QPAY_CALLBACK_URL!.trim()}?order=${encodeURIComponent(
          input.orderNumber
        )}`,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!invRes.ok) throw new Error(`QPay invoice failed (${invRes.status})`);
    const data = (await invRes.json()) as {
      invoice_id: string;
      qr_text?: string;
      qr_image?: string;
      urls?: Array<{ name?: string; description?: string; link?: string }>;
    };

    return {
      invoiceId: data.invoice_id,
      mode: "live",
      merchantInvoiceCode: process.env.QPAY_INVOICE_CODE!.trim(),
      amountMnt: Math.round(input.amountMnt),
      qrText: data.qr_text || "",
      qrImageUrl: data.qr_image ? `data:image/png;base64,${data.qr_image}` : null,
      deepLinks: (data.urls || []).map((u) => ({
        name: u.name || "Bank",
        description: u.description || u.name || "Bank",
        link: u.link || "#",
      })),
      status: "pending",
      createdAt,
    };
  }

  const qrPayload = `ROUTECATERING|ORDER:${input.orderNumber}|AMOUNT:${Math.round(input.amountMnt)}MNT|MODE:ARCHITECTURE_PREVIEW`;
  return {
    invoiceId: `QPAY-ARCH-${input.orderNumber}`,
    mode: "architecture_preview",
    merchantInvoiceCode: "CONFIGURE_VIA_ENV_QPAY_INVOICE_CODE",
    amountMnt: Math.round(input.amountMnt),
    qrText: qrPayload,
    qrImageUrl: null,
    deepLinks: BANKS.map((b) => ({
      name: b.name,
      description: b.description,
      link: `${b.scheme}${encodeURIComponent(qrPayload)}`,
    })),
    status: "pending",
    createdAt,
  };
}
