import type { Order, OrderStatus, Product, ShippingAddress } from "@/types/store";

export type ServiceErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "validation"
  | "stock_conflict"
  | "status_conflict"
  | "rate_limited"
  | "unavailable";

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ServiceErrorCode; message: string; requestId?: string } };

export interface CatalogQuery {
  query?: string;
  categoryId?: string;
  storeId?: string;
  cursor?: string;
  limit: number;
}

export interface CatalogService {
  list(input: CatalogQuery): Promise<ServiceResult<{ items: Product[]; nextCursor: string | null }>>;
  get(productId: string): Promise<ServiceResult<Product>>;
}

export interface CheckoutRequest {
  idempotencyKey: string;
  address: ShippingAddress;
  paymentMethod: "card" | "kesar_pay" | "cod";
}

export interface OrderService {
  checkout(input: CheckoutRequest): Promise<ServiceResult<{ order: Order; paymentNextAction?: { kind: "redirect" | "qr"; value: string } }>>;
  getOwned(orderId: string): Promise<ServiceResult<Order>>;
  advanceFulfillment(input: { orderId: string; expectedStatus: OrderStatus; nextStatus: OrderStatus }): Promise<ServiceResult<Order>>;
  cancel(input: { orderId: string; reason: string }): Promise<ServiceResult<Order>>;
}

export interface InventoryService {
  adjust(input: { variantId: string; delta: number; reason: string; idempotencyKey: string }): Promise<ServiceResult<{ available: number; movementId: string }>>;
}

/** UI adapters can use these deterministic IDs until the server returns UUID-backed variant IDs. */
export function getVariantAdapterId(product: Product, sizeIndex: number, colorIndex: number): string | null {
  return product.variantIds[`${sizeIndex}:${colorIndex}`] ?? null;
}
