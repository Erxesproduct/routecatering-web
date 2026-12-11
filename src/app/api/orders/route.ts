import { NextResponse } from "next/server";
import { getEffectivePrice, getProductById } from "@/lib/catalog";
import {
  calculateDeliveryFee,
  DELIVERY_ZONES,
  generateOrderNumber,
  getDeliveryZone,
  ORDER_STATUS_FLOW,
} from "@/lib/order-config";
import { createQPayInvoice } from "@/lib/qpay";
import { issueEbarimtReceipt, validateCompanyRegister } from "@/lib/ebarimt";
import type {
  CartItem,
  DeliveryZoneCode,
  EbarimtType,
  OrderRecord,
  PaymentMethodCode,
} from "@/lib/types";

export async function GET() {
  return NextResponse.json({
    deliveryZones: DELIVERY_ZONES,
    orderStatuses: ORDER_STATUS_FLOW,
    erxesAdminPath: "Settings → e-Commerce → Delivery Zones & Order Statuses",
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      items?: Array<{ productId: number; quantity: number; selectedOption?: string }>;
      deliveryZone?: DeliveryZoneCode;
      paymentMethod?: PaymentMethodCode;
      ebarimtType?: EbarimtType;
      companyRegister?: string;
      companyName?: string;
      eventDate?: string;
      eventTime?: string;
      guestCount?: number;
      customer?: {
        fullName?: string;
        phone?: string;
        email?: string;
        city?: string;
        district?: string;
        addressLine?: string;
        notes?: string;
      };
    };

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Захиалах хоолоо сонгоно уу." }, { status: 400 });
    }

    const fullName = String(body.customer?.fullName || "").trim();
    const phone = String(body.customer?.phone || "").trim();
    const addressLine = String(body.customer?.addressLine || "").trim();
    if (!fullName || !phone || !addressLine) {
      return NextResponse.json(
        { error: "Нэр, утасны дугаар болон хүргэлтийн хаягаа бүрэн оруулна уу." },
        { status: 400 }
      );
    }

    const ebarimtType: EbarimtType =
      body.ebarimtType === "organization" ? "organization" : "individual";
    if (ebarimtType === "organization" && !validateCompanyRegister(body.companyRegister || "")) {
      return NextResponse.json(
        { error: "Байгууллагын регистрийн дугаар 7 оронтой тоо байх ёстой." },
        { status: 400 }
      );
    }

    const resolvedItems: CartItem[] = [];
    for (const raw of body.items) {
      const product = getProductById(Number(raw.productId));
      const qty = Math.max(1, Math.min(200, Math.round(Number(raw.quantity || 1))));
      if (!product) {
        return NextResponse.json(
          { error: `Хоол олдсонгүй (ID: ${raw.productId}).` },
          { status: 400 }
        );
      }
      const unitPrice = getEffectivePrice(product);
      resolvedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        sku: product.sku,
        image: product.images[0] || "/images/routecatering-logo.png",
        unitPrice,
        originalPrice: product.price,
        quantity: qty,
        selectedOption: raw.selectedOption,
        categoryName: product.categoryName,
        servingTag: product.servingTag,
      });
    }

    const subtotalMnt = resolvedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const deliveryZone: DeliveryZoneCode = DELIVERY_ZONES.some((z) => z.code === body.deliveryZone)
      ? (body.deliveryZone as DeliveryZoneCode)
      : "ub_catering_delivery";
    const zoneConfig = getDeliveryZone(deliveryZone);
    const { feeMnt: deliveryFeeMnt, freeDeliveryApplied } = calculateDeliveryFee(
      deliveryZone,
      subtotalMnt
    );
    const totalMnt = subtotalMnt + deliveryFeeMnt;
    const paymentMethod: PaymentMethodCode =
      body.paymentMethod === "bank_transfer" ? "bank_transfer" : "qpay";

    const orderNumber = generateOrderNumber();

    const [qpayInvoice, ebarimt] = await Promise.all([
      paymentMethod === "qpay"
        ? createQPayInvoice({
            orderNumber,
            amountMnt: totalMnt,
            description: `Route Catering захиалга ${orderNumber}`,
            customerPhone: phone,
          })
        : Promise.resolve(undefined),
      issueEbarimtReceipt({
        orderNumber,
        type: ebarimtType,
        companyRegister: body.companyRegister,
        companyName: body.companyName,
        totalAmountMnt: totalMnt,
        items: resolvedItems.map((i) => ({
          name: i.name,
          sku: i.sku,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      }),
    ]);

    const order: OrderRecord = {
      orderNumber,
      createdAt: new Date().toISOString(),
      status: "pending_payment",
      eventDate: body.eventDate ? String(body.eventDate).trim() : undefined,
      eventTime: body.eventTime ? String(body.eventTime).trim() : undefined,
      guestCount: body.guestCount ? Number(body.guestCount) : undefined,
      customer: {
        fullName,
        phone,
        email: String(body.customer?.email || "").trim(),
        city: String(body.customer?.city || "Улаанбаатар").trim(),
        district: String(body.customer?.district || zoneConfig.districts[0] || "").trim(),
        addressLine,
        notes: body.customer?.notes ? String(body.customer.notes).trim() : undefined,
      },
      items: resolvedItems,
      subtotalMnt,
      deliveryZone,
      deliveryZoneLabel: zoneConfig.nameMn,
      deliveryFeeMnt,
      freeDeliveryApplied,
      totalMnt,
      paymentMethod,
      qpayInvoice,
      ebarimt,
    };

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Захиалга үүсгэхэд алдаа гарлаа.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
