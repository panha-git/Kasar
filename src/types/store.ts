export type CategoryIcon =
  | "i-dress"
  | "i-top"
  | "i-shoe"
  | "i-watch"
  | "i-bottle"
  | "i-mug"
  | "i-bag"
  | "i-coat"
  | "i-ring"
  | "i-serum"
  | "i-lamp"
  | "i-sneaker";

export type GalleryAngle = "front" | "detail" | "scale";
export type DataOrigin = "demo" | "real";

export interface Category {
  id: string;
  parent_id: string | null;
  name_en: string;
  bg: string;
  icon: CategoryIcon;
  image: string;
  tagline: string;
}

export interface StoreInfo {
  id: string;
  name: string;
  handle: string;
  city: string;
  verified: boolean;
  badge: string;
  description: string;
  rating: number | null;
  ratingCount: number | null;
  responseTime: string;
}

export type SizeOption = [label: string, delta: number];
export type ColorOption = [name: string, hex: string, softBg: string];

export interface ProductColorVariant {
  colourName: string;
  swatchHex: string;
  softBg: string;
  /** Real photographs of THIS exact product in THIS colour (empty when photo is coming soon) */
  images: string[];
  skuCode: string;
}

export interface Product {
  id: string;
  dataOrigin: DataOrigin;
  demoKey?: string;
  store_id: string;
  category_id: string;
  title: string;
  photo: string;
  secondaryPhoto?: string;
  /** Structured per-colour variants with real images[] per colour */
  variants: ProductColorVariant[];
  isNew?: boolean;
  archived?: boolean;
  published: boolean;
  compareAtPrice?: number;
  winterGroup?: "womens" | "mens" | "kids" | "boots" | "accessories" | "cashmere";
  icon: CategoryIcon;
  isBottle?: boolean;
  featured: boolean;
  rating: number | null;
  reviews: number;
  base: number;
  sku: string;
  material: string;
  desc: string;
  sizeLabel: string;
  sizes: SizeOption[];
  colors: ColorOption[];
  stock: number;
  /** Per-variant stock keyed by `${sizeIndex}:${colorIndex}` */
  variantStock: Record<string, number>;
  /** Deterministic adapter IDs keyed by `${sizeIndex}:${colorIndex}` until the backend assigns UUIDs. */
  variantIds: Record<string, string>;
  deliveryFee: number;
  freeDeliveryOver: number;
  deliveryEstimate: string;
  returnPolicy: string;
  specs: [label: string, value: string][];
}

export interface CartItem {
  key: string; // `${productId}__${sizeLabel}__${colorName}`
  productId: string;
  sizeIndex: number;
  colorIndex: number;
  qty: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
}

export type OrderStatus = "confirmed" | "packed" | "shipped" | "delivered" | "cancelled";

export interface OrderItemSnapshot {
  productId: string;
  title: string;
  sku: string;
  sizeLabel: string;
  colorName: string;
  colorHex: string;
  colorBg: string;
  icon: CategoryIcon;
  isBottle?: boolean;
  unitPrice: number;
  qty: number;
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  deliveryMethod: "standard" | "express";
}

export interface Order {
  id: string;
  dataOrigin?: DataOrigin;
  createdAt: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  promoCode: string | null;
  shippingCost: number;
  tax: number;
  total: number;
  shipping: ShippingAddress;
  paymentMethod: "card" | "kesar_pay" | "cod";
  paymentSummary: string;
}

export type UserRole = "buyer" | "seller" | "guest";

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  city: string;
}

export type ThemeChoice = "system" | "light" | "dark";

export type SortOption = "featured" | "newest" | "price-asc" | "price-desc" | "rating" | "reviews";

export type MainTab = "shop" | "stores" | "orders" | "seller";

export type ToastTone = "ok" | "info" | "warn" | "err";

export interface ToastMessage {
  id: string;
  message: string;
  tone: ToastTone;
}
