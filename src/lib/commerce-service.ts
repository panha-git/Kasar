import type { CartItem, Order, OrderStatus, Product, ShippingAddress } from "@/types/store";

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

export type VerifiedRole = "buyer" | "seller" | "admin";

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string | null;
}

export interface AuthSession {
  user: AuthenticatedUser;
  roles: VerifiedRole[];
  expiresAt: string;
}

/** Roles in this result must be derived and enforced by the server. */
export interface AuthService {
  getSession(): Promise<ServiceResult<AuthSession | null>>;
  signIn(input: { email: string; password: string }): Promise<ServiceResult<AuthSession>>;
  register(input: { email: string; password: string; displayName: string }): Promise<ServiceResult<AuthSession>>;
  signOut(): Promise<ServiceResult<null>>;
}

export interface ProductWriteInput {
  title: string;
  description: string;
  categoryId: string;
  price: number;
  imageUrls: string[];
  variants: Array<{ id?: string; sku: string; label: string; priceDelta: number; stock: number }>;
}

export interface ProductManagementService {
  create(input: ProductWriteInput): Promise<ServiceResult<Product>>;
  update(productId: string, input: ProductWriteInput): Promise<ServiceResult<Product>>;
  setPublished(productId: string, published: boolean): Promise<ServiceResult<Product>>;
  archive(productId: string): Promise<ServiceResult<null>>;
}

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerProfile {
  id: string;
  userId: string;
  storeId: string | null;
  status: SellerApplicationStatus;
}

export interface SellerManagementService {
  apply(input: { legalName: string; storeName: string; city: string }): Promise<ServiceResult<SellerProfile>>;
  getMine(): Promise<ServiceResult<SellerProfile | null>>;
  updateStore(input: { storeId: string; name: string; description: string }): Promise<ServiceResult<null>>;
}

export interface CartLineInput {
  variantId: string;
  quantity: number;
}

export interface CartService {
  getMine(): Promise<ServiceResult<{ id: string; items: CartItem[] }>>;
  add(input: CartLineInput): Promise<ServiceResult<{ id: string; items: CartItem[] }>>;
  setQuantity(input: CartLineInput): Promise<ServiceResult<{ id: string; items: CartItem[] }>>;
  remove(variantId: string): Promise<ServiceResult<null>>;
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

export type PaymentStatus = "pending" | "requires_action" | "authorized" | "failed" | "refunded";

export interface PaymentResult {
  id: string;
  orderId: string;
  status: PaymentStatus;
  nextAction?: { kind: "redirect" | "qr"; value: string };
}

export interface PaymentService {
  createForOrder(input: { orderId: string; method: CheckoutRequest["paymentMethod"]; idempotencyKey: string }): Promise<ServiceResult<PaymentResult>>;
  getForOwnedOrder(orderId: string): Promise<ServiceResult<PaymentResult | null>>;
}

/** UI adapters can use these deterministic IDs until the server returns UUID-backed variant IDs. */
export function getVariantAdapterId(product: Product, sizeIndex: number, colorIndex: number): string | null {
  return product.variantIds[`${sizeIndex}:${colorIndex}`] ?? null;
}
