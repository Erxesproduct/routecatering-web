import { NextResponse } from "next/server";
import { createQPayInvoice, getQPayRuntimeStatus } from "@/lib/qpay";

export async function GET() {
  return NextResponse.json(getQPayRuntimeStatus());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      orderNumber?: string;
      amountMnt?: number;
      description?: string;
      customerPhone?: string;
    };

    const orderNumber = String(body.orderNumber || "").trim();
    const amountMnt = Number(body.amountMnt || 0);
    if (!orderNumber || !Number.isFinite(amountMnt) || amountMnt <= 0) {
      return NextResponse.json(
        { error: "Захиалгын дугаар болон төлбөрийн дүн зөв оруулна уу." },
        { status: 400 }
      );
    }

    const invoice = await createQPayInvoice({
      orderNumber,
      amountMnt,
      description: body.description || `Route Catering захиалга ${orderNumber}`,
      customerPhone: body.customerPhone || "guest",
    });

    return NextResponse.json({
      invoice,
      runtime: getQPayRuntimeStatus(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "QPay нэхэмжлэх үүсгэхэд алдаа гарлаа.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
