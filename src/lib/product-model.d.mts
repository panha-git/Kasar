import type { ColorOption, Product, SizeOption } from "@/types/store";

export function makeVariantIds(
  productId: string,
  sizes: SizeOption[],
  colors: ColorOption[],
): Record<string, string>;

export function normalizeStoredProduct(
  product: Product,
  knownDemoIds: Set<string>,
  retiredDemoIds: Set<string>,
): Product;

export function distributeVariantStock(
  requestedStock: number,
  variantKeys: string[],
): Record<string, number>;
