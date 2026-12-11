"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatMnt, getShopMeta } from "@/lib/catalog";
import {
  calculateDeliveryFee,
  DELIVERY_ZONES,
  FREE_DELIVERY_THRESHOLD_MNT,
  getDeliveryZone,
} from "@/lib/order-config";
import type { DeliveryZoneCode, EbarimtType, OrderRecord, PaymentMethodCode } from "@/lib/types";

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function CheckoutPage() {
  const router = useRouter();
  const shop = getShopMeta();
  const { cart, cartSubtotal, saveOrder, clearCart, showToast } = useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZoneCode>("ub_catering_delivery");
  const [district, setDistrict] = useState(DELIVERY_ZONES[0].districts[0]);
  const [addressLine, setAddressLine] = useState("");
  const [eventDate, setEventDate] = useState(getTomorrowIso);
  const [eventTime, setEventTime] = useState("12:30");
  const [guestCount, setGuestCount] = useState("25");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodCode>("qpay");
  const [ebarimtType, setEbarimtType] = useState<EbarimtType>("individual");
  const [companyRegister, setCompanyRegister] = useState("");
  const [companyName, setCompanyName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedZone = useMemo(() => getDeliveryZone(deliveryZone), [deliveryZone]);
  const { feeMnt, freeDeliveryApplied } = useMemo(
    () => calculateDeliveryFee(deliveryZone, cartSubtotal),
    [deliveryZone, cartSubtotal]
  );
  const totalMnt = cartSubtotal + feeMnt;
  const remainingForFreeUb = Math.max(0, FREE_DELIVERY_THRESHOLD_MNT - cartSubtotal);

  function handleZoneChange(code: DeliveryZoneCode) {
    setDeliveryZone(code);
    const z = getDeliveryZone(code);
    setDistrict(z.districts[0] || "");
    if (code === "pickup_marshall_town" && !addressLine.trim()) {
      setAddressLine("Маршал таун хотхон · 109 байр (өөрөө авах)");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (cart.length === 0) {
      setErrorMessage("Захиалгын сагс хоосон байна. Эхлээд цэсээс хоолоо сонгоно уу.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            selectedOption: i.selectedOption,
          })),
          deliveryZone,
          paymentMethod,
          ebarimtType,
          companyRegister: ebarimtType === "organization" ? companyRegister.trim() : undefined,
          companyName: ebarimtType === "organization" ? companyName.trim() : undefined,
          eventDate: eventDate || undefined,
          eventTime: eventTime || undefined,
          guestCount: guestCount ? Number(guestCount) : undefined,
          customer: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            city: "Улаанбаатар",
            district,
            addressLine: addressLine.trim(),
            notes: notes.trim() || undefined,
          },
        }),
      });

      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMessage(data.error || "Захиалга үүсгэхэд алдаа гарлаа.");
        setSubmitting(false);
        return;
      }

      saveOrder(data.order);
      clearCart();
      showToast(`Захиалга ${data.order.orderNumber} амжилттай үүслээ`);
      router.push(`/orders/${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setErrorMessage("Сүлжээний алдаа гарлаа. Дахин оролдоно уу.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F544B] hover:text-[#1E3128]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Сагс руу буцах</span>
          </Link>
          <h1 className="mt-2 font-display text-4xl font-bold text-[#1B1613]">
            Катеринг захиалга баталгаажуулах
          </h1>
          <p className="mt-1 text-sm text-[#5F544B]">
            QPay, Хаан Банк шилжүүлэг болон eBarimt баримт автоматаар үүснэ.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#3D5A4C]/15 bg-white px-4 py-2 text-xs font-semibold text-[#1E3128]">
          <ShieldCheck className="h-4 w-4 text-[#C87D28]" />
          <span>100% урьдчилсан төлбөрөөр гал тогоо захиалга баталгаажуулна</span>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-[2rem] border border-[#3D5A4C]/12 bg-white px-6 py-16 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#C87D28]" />
          <h2 className="mt-3 font-display text-2xl font-bold text-[#1B1613]">
            Таны захиалгын сагс хоосон байна
          </h2>
          <p className="mt-2 text-sm text-[#5F544B]">
            Халуун, шинэхэн бэлтгэгдэх катеринг багц болон хоолуудаас эхлээд сонгоно уу.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1E3128] px-7 py-3 text-sm font-bold text-white hover:bg-[#3D5A4C]"
          >
            Цэс рүү очих
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            {/* Step 1: Event Schedule & Guest Count */}
            <section className="rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B1613]">
                  Арга хэмжээний тов &amp; Зочдын тоо
                </h2>
              </div>
              <p className="mt-1.5 text-xs text-[#5F544B]">
                20–30 хүний захиалгыг өмнөх оройн 18:00-аас өмнө, 50+ хүний хүлээн авалтыг 24–48 цагийн өмнө өгнө үү.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5F544B]">
                    <Calendar className="h-3.5 w-3.5 text-[#C87D28]" />
                    Хүргүүлэх өдөр *
                  </span>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5F544B]">
                    <Clock className="h-3.5 w-3.5 text-[#C87D28]" />
                    Хүргүүлэх цаг *
                  </span>
                  <input
                    type="time"
                    required
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5F544B]">
                    <Users className="h-3.5 w-3.5 text-[#C87D28]" />
                    Зочдын тоо (баримжаа)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    placeholder="ж: 30"
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>
              </div>
            </section>

            {/* Step 2: Delivery Zone */}
            <section className="rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-white">
                  2
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B1613]">
                  Хүргэлтийн бүс &amp; Үйлчилгээний хэлбэр
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {DELIVERY_ZONES.map((zone) => {
                  const active = deliveryZone === zone.code;
                  const zoneFee = calculateDeliveryFee(zone.code, cartSubtotal);
                  return (
                    <button
                      key={zone.code}
                      type="button"
                      onClick={() => handleZoneChange(zone.code)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-[#1E3128] bg-[#FAF5EB] ring-1 ring-[#1E3128]"
                          : "border-[#3D5A4C]/15 bg-white hover:border-[#3D5A4C]/40"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#C87D28]" />
                          <div>
                            <p className="text-sm font-bold text-[#1B1613]">{zone.nameMn}</p>
                            <p className="mt-0.5 text-xs text-[#5F544B]">{zone.estimatedTimeMn}</p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            zoneFee.feeMnt === 0
                              ? "bg-[#3D5A4C]/15 text-[#1E3128]"
                              : "bg-[#C87D28]/15 text-[#9E2F2B]"
                          }`}
                        >
                          {zoneFee.feeMnt === 0 ? "ҮНЭГҮЙ (0₮)" : formatMnt(zoneFee.feeMnt)}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#5F544B]">
                        {zone.coverageMn}
                      </p>
                    </button>
                  );
                })}
              </div>

              {deliveryZone === "ub_catering_delivery" && remainingForFreeUb > 0 && (
                <div className="mt-3 rounded-2xl bg-[#FAF5EB] px-4 py-3 text-xs text-[#5F544B]">
                  <strong className="text-[#1E3128]">{formatMnt(remainingForFreeUb)}</strong>{" "}
                  нэмж захиалбал Улаанбаатар дотор <strong className="text-[#9E2F2B]">ҮНЭГҮЙ</strong>{" "}
                  хүргүүлнэ (1,000,000₮ босго).
                </div>
              )}
            </section>

            {/* Step 3: Contact & Address */}
            <section className="rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-white">
                  3
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B1613]">
                  Захиалагчийн мэдээлэл &amp; Хаяг
                </h2>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-[#5F544B]">Хүлээн авагчийн нэр *</span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Овог, нэр эсвэл байгууллага"
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#5F544B]">Утасны дугаар *</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="8800-0000"
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#5F544B]">Имэйл (баримт авах)</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.mn"
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#5F544B]">Дүүрэг / Бүс *</span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                  >
                    {selectedZone.districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="mt-4 block">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5F544B]">
                  <MapPin className="h-3.5 w-3.5 text-[#C87D28]" />
                  Дэлгэрэнгүй хаяг / Арга хэмжээний байршил *
                </span>
                <input
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="Хороо, оффис / байр, давхар, танхимын нэр..."
                  className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-xs font-semibold text-[#5F544B]">
                  Тогоочид үлдээх тэмдэглэл (харшил, цагаан хоолтон зочин, таваглалт г.м.)
                </span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Жишээ нь: 3 цагаан хоолтон зочинтой, самрын харшилтай..."
                  className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                />
              </label>
            </section>

            {/* Step 4: Payment Method (QPay & Bank Transfer) */}
            <section className="rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-white">
                  4
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B1613]">
                  Төлбөрийн хэлбэр
                </h2>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("qpay")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "qpay"
                      ? "border-[#1E3128] bg-[#FAF5EB] ring-1 ring-[#1E3128]"
                      : "border-[#3D5A4C]/15 bg-white hover:border-[#3D5A4C]/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="h-5 w-5 text-[#C87D28]" />
                    <span className="text-sm font-bold text-[#1B1613]">QPay QR төлбөр</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5F544B]">
                    Монголын бүх банкны аппаар шууд QR уншуулж төлнө.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank_transfer")}
                  className={`rounded-2xl border p-4 text-left transition ${
                    paymentMethod === "bank_transfer"
                      ? "border-[#1E3128] bg-[#FAF5EB] ring-1 ring-[#1E3128]"
                      : "border-[#3D5A4C]/15 bg-white hover:border-[#3D5A4C]/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-[#C87D28]" />
                    <span className="text-sm font-bold text-[#1B1613]">Дансаар шилжүүлэх</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5F544B]">
                    {shop.bankTransfer.bankName} · {shop.bankTransfer.accountNumber} ({shop.bankTransfer.accountName})
                  </p>
                </button>
              </div>
            </section>

            {/* Step 5: eBarimt Receipt */}
            <section className="rounded-3xl border border-[#3D5A4C]/12 bg-white p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1E3128] text-xs font-bold text-white">
                  5
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1B1613]">
                  eBarimt НӨАТ-ын баримт
                </h2>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setEbarimtType("individual")}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                    ebarimtType === "individual"
                      ? "border-[#1E3128] bg-[#FAF5EB] ring-1 ring-[#1E3128]"
                      : "border-[#3D5A4C]/15 bg-white"
                  }`}
                >
                  <User className="h-4 w-4 text-[#C87D28]" />
                  <div>
                    <p className="text-sm font-bold text-[#1B1613]">Хувь хүн (B2C)</p>
                    <p className="text-[11px] text-[#5F544B]">Сугалааны дугаар + QR</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setEbarimtType("organization")}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition ${
                    ebarimtType === "organization"
                      ? "border-[#1E3128] bg-[#FAF5EB] ring-1 ring-[#1E3128]"
                      : "border-[#3D5A4C]/15 bg-white"
                  }`}
                >
                  <Building2 className="h-4 w-4 text-[#C87D28]" />
                  <div>
                    <p className="text-sm font-bold text-[#1B1613]">Байгууллага (B2B)</p>
                    <p className="text-[11px] text-[#5F544B]">7 оронтой РД-ээр шивнэ</p>
                  </div>
                </button>
              </div>

              {ebarimtType === "organization" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5F544B]">
                      Байгууллагын РД (7 оронтой) *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={7}
                      value={companyRegister}
                      onChange={(e) => setCompanyRegister(e.target.value.replace(/\D/g, ""))}
                      placeholder="1234567"
                      className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 font-mono text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5F544B]">Байгууллагын нэр</span>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Жишээ ХХК"
                      className="mt-1.5 w-full rounded-2xl border border-[#3D5A4C]/20 bg-[#FAF5EB]/50 px-3.5 py-2.5 text-sm text-[#1B1613] focus:border-[#1E3128] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>
              )}
            </section>
          </div>

          {/* Right Summary Rail */}
          <aside className="h-fit rounded-[2rem] border border-[#3D5A4C]/15 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#1B1613]">Захиалгын хураангуй</h2>
              <Receipt className="h-5 w-5 text-[#C87D28]" />
            </div>

            <ul className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedOption || ""}`}
                  className="flex items-center gap-3 border-b border-[#3D5A4C]/10 pb-3 last:border-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#1B1613]">{item.name}</p>
                    <p className="text-xs text-[#5F544B]">
                      {item.quantity} × {formatMnt(item.unitPrice)}
                      {item.selectedOption ? ` · ${item.selectedOption}` : ""}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#1E3128]">
                    {formatMnt(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-[#3D5A4C]/12 pt-4 text-sm">
              <div className="flex items-center justify-between text-[#5F544B]">
                <span>Хоолны дүн</span>
                <span className="font-semibold text-[#1B1613]">{formatMnt(cartSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#5F544B]">
                <span>Хүргэлт ({selectedZone.code === "pickup_marshall_town" ? "Өөрөө авах" : "УБ"})</span>
                <span className="font-semibold text-[#1E3128]">
                  {freeDeliveryApplied ? "ҮНЭГҮЙ (0₮)" : formatMnt(feeMnt)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#3D5A4C]/12 pt-3 text-base font-bold text-[#1B1613]">
                <span>Нийт төлөх дүн</span>
                <span className="font-display text-2xl text-[#1E3128]">{formatMnt(totalMnt)}</span>
              </div>
            </div>

            {errorMessage && (
              <div className="mt-4 rounded-2xl border border-[#9E2F2B]/30 bg-[#9E2F2B]/8 px-4 py-3 text-xs font-semibold text-[#9E2F2B]">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#1E3128] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#C87D28] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{submitting ? "Захиалга үүсгэж байна..." : "Захиалга баталгаажуулах"}</span>
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-[#5F544B]">
              Яаралтай эсвэл 100+ хүний хүлээн авалтын тусгай меню авах бол{" "}
              <a href={`tel:${shop.phone}`} className="font-bold text-[#1E3128] underline">
                {shop.phone}
              </a>{" "}
              дугаараар холбогдоорой.
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
