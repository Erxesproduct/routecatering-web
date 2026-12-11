import { NextResponse } from "next/server";
import { getQPayRuntimeStatus } from "@/lib/qpay";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  return NextResponse.json({
    received: true,
    orderNumber: searchParams.get("order") || searchParams.get("orderNumber") || null,
    status: "acknowledged",
    runtime: getQPayRuntimeStatus(),
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  let payload: Record<string, unknown> = {};
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    // empty callback body allowed
  }
  return NextResponse.json({
    received: true,
    orderNumber:
      searchParams.get("order") ||
      (typeof payload.sender_invoice_no === "string" ? payload.sender_invoice_no : null),
    status: "acknowledged",
    runtime: getQPayRuntimeStatus(),
    timestamp: new Date().toISOString(),
  });
}
