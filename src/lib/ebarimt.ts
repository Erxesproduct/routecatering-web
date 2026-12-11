import type { EbarimtReceiptPreview, EbarimtType } from "@/lib/types";

const REQUIRED_VARS = [
  "EBARIMT_POSAPI_URL",
  "EBARIMT_MERCHANT_TIN",
  "EBARIMT_BRANCH_NO",
  "EBARIMT_DISTRICT_CODE",
] as const;

export function getEbarimtRuntimeStatus() {
  const missingEnvVars = REQUIRED_VARS.filter((k) => !process.env[k]?.trim());
  const configured = missingEnvVars.length === 0;
  return {
    provider: "eBarimt PosAPI 3.0",
    configured,
    mode: (configured ? "live" : "architecture_preview") as "live" | "architecture_preview",
    requiredEnvVars: [...REQUIRED_VARS],
    missingEnvVars,
    erxesAdminPath: "Settings → Integrations → eBarimt (PosAPI)",
  };
}

export function validateCompanyRegister(reg: string): boolean {
  return /^\d{7}$/.test(reg.trim());
}

export async function issueEbarimtReceipt(input: {
  orderNumber: string;
  type: EbarimtType;
  companyRegister?: string;
  companyName?: string;
  totalAmountMnt: number;
  items: Array<{ name: string; sku: string; quantity: number; unitPrice: number }>;
}): Promise<EbarimtReceiptPreview> {
  const status = getEbarimtRuntimeStatus();
  const totalAmountMnt = Math.round(input.totalAmountMnt);
  const vatAmountMnt = Math.round(totalAmountMnt / 11);
  const issuedAt = new Date().toISOString();

  if (input.type === "organization" && !validateCompanyRegister(input.companyRegister || "")) {
    throw new Error("Байгууллагын регистрийн дугаар 7 оронтой тоо байх ёстой.");
  }

  if (status.configured) {
    const res = await fetch(
      `${process.env.EBARIMT_POSAPI_URL!.trim().replace(/\/$/, "")}/rest/receipt`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchNo: process.env.EBARIMT_BRANCH_NO!.trim(),
          totalAmount: totalAmountMnt,
          totalVAT: vatAmountMnt,
          totalCityTax: 0,
          districtCode: process.env.EBARIMT_DISTRICT_CODE!.trim(),
          merchantTin: process.env.EBARIMT_MERCHANT_TIN!.trim(),
          posNo: "001",
          type: input.type === "organization" ? "B2B_RECEIPT" : "B2C_RECEIPT",
          customerTin: input.type === "organization" ? input.companyRegister?.trim() : undefined,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    if (!res.ok) throw new Error(`PosAPI failed (${res.status})`);
    const data = (await res.json()) as { id?: string; lottery?: string; qrData?: string };
    return {
      receiptId: data.id || `EB-${input.orderNumber}`,
      mode: "live",
      type: input.type,
      companyRegister: input.type === "organization" ? input.companyRegister?.trim() : undefined,
      companyName: input.type === "organization" ? input.companyName?.trim() : undefined,
      ddtd: data.id || `DDTD-${input.orderNumber}`,
      lotteryNumber: input.type === "individual" ? data.lottery || null : null,
      qrData: data.qrData || "",
      totalAmountMnt,
      vatAmountMnt,
      issuedAt,
      status: "issued",
    };
  }

  const num = input.orderNumber.replace(/\D/g, "").padEnd(10, "0").slice(0, 10);
  return {
    receiptId: `EBARIMT-ARCH-${input.orderNumber}`,
    mode: "architecture_preview",
    type: input.type,
    companyRegister: input.type === "organization" ? input.companyRegister?.trim() : undefined,
    companyName: input.type === "organization" ? input.companyName?.trim() : undefined,
    ddtd: `PREVIEW-DDTD-${num}`,
    lotteryNumber: null,
    qrData: `EBARIMT|ROUTECATERING|MODE:ARCHITECTURE_PREVIEW|ORDER:${input.orderNumber}|TOTAL:${totalAmountMnt}`,
    totalAmountMnt,
    vatAmountMnt,
    issuedAt,
    status: "pending_posapi_config",
  };
}
