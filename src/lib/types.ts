export type CourseKey =
  | "family-sets"
  | "event-packages"
  | "main-courses"
  | "canapes"
  | "salads"
  | "soups"
  | "desserts";

export interface CategoryNode {
  id: number;
  name: string;
  parentId: number | null;
  level: number;
  children: CategoryNode[];
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  sku: string;
  categoryId: number;
  categoryIds: number[];
  categoryName: string;
  courseKey: CourseKey;
  sensoryNote: string;
  servingTag: string;
  price: number;
  salePrice: number | null;
  discountPercent: number | null;
  currency: "MNT";
  images: string[];
  shortDescription: string;
  description: string;
  options: ProductOption[];
  isFeatured: boolean;
  isOnSale: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ShopMeta {
  name: string;
  companyName: string;
  taglineMn: string;
  description: string;
  logo: string;
  remoteLogo: string | null;
  phone: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  paymentPolicy: string;
  deliveryPolicy: string;
  termsOfService: string;
  freeDeliveryThresholdMnt: number;
  hasQpayReference: boolean;
  bankTransfer: {
    bankName: string;
    bankCode: string;
    accountNumber: string;
    accountName: string;
  };
}

export interface CatalogData {
  importedAt: string;
  sourceDomain: string;
  sourceShopId: number;
  shop: ShopMeta;
  categories: CategoryNode[];
  products: Product[];
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  selectedOption?: string;
  categoryName: string;
  servingTag: string;
}

export type DeliveryZoneCode =
  | "ub_catering_delivery"
  | "ub_full_setup"
  | "pickup_marshall_town";
export type PaymentMethodCode = "qpay" | "bank_transfer";
export type EbarimtType = "individual" | "organization";
export type OrderStatusCode =
  | "pending_payment"
  | "payment_verified"
  | "chef_preparing"
  | "plating_packing"
  | "en_route"
  | "delivered"
  | "cancelled";

export interface QPayBankLink {
  name: string;
  description: string;
  link: string;
}

export interface QPayInvoicePreview {
  invoiceId: string;
  mode: "live" | "architecture_preview";
  merchantInvoiceCode: string;
  amountMnt: number;
  qrText: string;
  qrImageUrl: string | null;
  deepLinks: QPayBankLink[];
  status: "pending" | "paid" | "expired";
  createdAt: string;
}

export interface EbarimtReceiptPreview {
  receiptId: string;
  mode: "live" | "architecture_preview";
  type: EbarimtType;
  companyRegister?: string;
  companyName?: string;
  ddtd: string;
  lotteryNumber: string | null;
  qrData: string;
  totalAmountMnt: number;
  vatAmountMnt: number;
  issuedAt: string;
  status: "issued" | "pending_posapi_config";
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  status: OrderStatusCode;
  eventDate?: string;
  eventTime?: string;
  guestCount?: number;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    city: string;
    district: string;
    addressLine: string;
    notes?: string;
  };
  items: CartItem[];
  subtotalMnt: number;
  deliveryZone: DeliveryZoneCode;
  deliveryZoneLabel: string;
  deliveryFeeMnt: number;
  freeDeliveryApplied: boolean;
  totalMnt: number;
  paymentMethod: PaymentMethodCode;
  qpayInvoice?: QPayInvoicePreview;
  ebarimt: EbarimtReceiptPreview;
}
