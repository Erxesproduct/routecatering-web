import { NextResponse } from "next/server";
import { getEbarimtRuntimeStatus, issueEbarimtReceipt } from "@/lib/ebarimt";
import type { EbarimtType } from "@/lib/types";

export async function GET() {
  return NextResponse.json(getEbarimtRuntimeStatus());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderNumber?: string;
      type?: EbarimtType;
      companyRegister?: string;
      companyName?: string;
      totalAmountMnt?: number;
      items?: Array<{ name: string; sku: string; quantity: number; unitPrice: number }>;
    };

    const orderNumber = String(body.orderNumber || "").trim();
    const totalAmountMnt = Number(body.totalAmountMnt || 0);
    if (!orderNumber || !Number.isFinite(totalAmountMnt) || totalAmountMnt <= 0) {
      return NextResponse.json(
        { error: "Захиалгын дугаар болон дүн зөв оруулна уу." },
        { status: 400 }
      );
    }

    const receipt = await issueEbarimtReceipt({
      orderNumber,
      type: body.type === "organization" ? "organization" : "individual",
      companyRegister: body.companyRegister,
      companyName: body.companyName,
      totalAmountMnt,
      items: Array.isArray(body.items) ? body.items : [],
    });

    return NextResponse.json({
      receipt,
      runtime: getEbarimtRuntimeStatus(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "eBarimt баримт үүсгэхэд алдаа гарлаа.";
    const status = message.includes("7 оронтой") ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
