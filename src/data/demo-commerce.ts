import type { Order, ProductReview } from "@/types/store";

export const DEMO_PROMO_CODES: Record<
  string,
  { label: string; type: "percent" | "freeship" | "fixed"; value: number }
> = {
  KESAR10: { label: "10% off welcome discount", type: "percent", value: 10 },
  SAFFRON15: { label: "15% off curated order", type: "percent", value: 15 },
  FREESHIP: { label: "Free standard or express shipping", type: "freeship", value: 0 },
  SAVE20: { label: "$20 off orders over $120", type: "fixed", value: 20 },
};

export const DEMO_REVIEWS: ProductReview[] = [];

export const DEMO_ORDERS: Order[] = [
  {
    id: "KSR-2026-4812",
    createdAt: "2026-12-26T14:22:00.000Z",
    status: "shipped",
    items: [
      {
        productId: "p_trav_bottle",
        title: "VANTA Insulated Travel Bottle",
        sku: "VNT-750ML-FOR",
        sizeLabel: "750ml",
        colorName: "Forest Green",
        colorHex: "#0F3D34",
        colorBg: "#E7EFEA",
        icon: "i-bottle",
        isBottle: true,
        unitPrice: 34,
        qty: 1,
      },
      {
        productId: "p_book_stack",
        title: "Khmer Modern Architecture Monograph",
        sku: "BKM-HARDC-CRE",
        sizeLabel: "Hardcover",
        colorName: "Cream Sand",
        colorHex: "#DDD2C0",
        colorBg: "#F5F1EA",
        icon: "i-mug",
        unitPrice: 46,
        qty: 1,
      },
    ],
    subtotal: 80,
    discount: 8,
    promoCode: "KESAR10",
    shippingCost: 0,
    tax: 5.76,
    total: 77.76,
    shipping: {
      fullName: "Demo Buyer",
      email: "buyer@example.test",
      phone: "+855 00 000 000",
      street: "Demo Street, Central District",
      city: "Phnom Penh",
      postalCode: "120207",
      country: "Cambodia",
      deliveryMethod: "standard",
    },
    paymentMethod: "card",
    paymentSummary: "Test payment preview · not processed",
  },
];
