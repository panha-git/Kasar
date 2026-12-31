import type {
  Category,
  GalleryAngle,
  Product,
} from "@/types/store";

export const SAMPLE_DATA_LABEL =
  "Sample products and prices for preview — no invented ratings or sales numbers.";

export const GALLERY_ANGLES: { id: GalleryAngle; label: string }[] = [
  { id: "front", label: "Front view" },
  { id: "detail", label: "Close-up detail" },
  { id: "scale", label: "Finish & scale" },
];

export const CATEGORIES: Category[] = [
  {
    id: "cat_furniture",
    parent_id: null,
    name_en: "Furniture",
    bg: "#EFE4DA",
    icon: "i-lamp",
    image: "/images/furniture.jpg",
    tagline: "Sculpted armchairs, solid wood tables & warm studio lighting",
  },
  {
    id: "cat_travel",
    parent_id: null,
    name_en: "Travel",
    bg: "#E4E8DE",
    icon: "i-bag",
    image: "/images/travel.jpg",
    tagline: "Polycarbonate carry-ons, weekend duffles & packable essentials",
  },
  {
    id: "cat_tech",
    parent_id: null,
    name_en: "Tech",
    bg: "#E7E6F0",
    icon: "i-watch",
    image: "/images/tech.jpg",
    tagline: "Minimal audio, tactile keyboards & aluminum desk accessories",
  },
  {
    id: "cat_sneakers",
    parent_id: null,
    name_en: "Sneakers",
    bg: "#E1ECEB",
    icon: "i-sneaker",
    image: "/images/sneakers.jpg",
    tagline: "Clean leather court trainers, lightweight runners & daily pairs",
  },
  {
    id: "cat_handbag",
    parent_id: null,
    name_en: "Hand Bag",
    bg: "#ECE6DD",
    icon: "i-bag",
    image: "/images/handbag.jpg",
    tagline: "Woven leather totes, structured shoulder bags & evening minis",
  },
  {
    id: "cat_books",
    parent_id: null,
    name_en: "Books",
    bg: "#DFE9E8",
    icon: "i-mug",
    image: "/images/books.jpg",
    tagline: "Architecture monographs, design editions & linen-bound journals",
  },
];

export const FREE_SHIPPING_THRESHOLD = 75;

export function buildVariantSku(
  product: Product,
  sizeIndex: number,
  colorIndex: number
): string {
  const size = product.sizes[sizeIndex]?.[0] ?? "STD";
  const color = product.colors[colorIndex]?.[0] ?? "DEF";
  const sizeCode = size.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 5);
  const colorCode = color.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 3);
  return `${product.sku}-${sizeCode}-${colorCode}`;
}

export function getVariantPrice(product: Product, sizeIndex: number): number {
  const delta = product.sizes[sizeIndex]?.[1] ?? 0;
  return Math.max(1, product.base + delta);
}

export function getVariantStock(
  product: Product,
  sizeIndex: number,
  colorIndex: number
): number {
  const key = `${sizeIndex}:${colorIndex}`;
  if (product.variantStock && typeof product.variantStock[key] === "number") {
    return product.variantStock[key];
  }
  return product.stock;
}
