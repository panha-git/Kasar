# Frontend integration contract

This contract follows the linked KESAR Backend & Database Architecture proposal. It does not create a second schema or claim that Supabase is connected. The backend proposal is unverified and its open decisions require team review.

## Existing model to service mapping

| Frontend model | Backend ownership target |
| --- | --- |
| `Product` | `products` plus `product_variants`, `product_images`, and `inventory`; UI adapter maps server records into the current view model. |
| Categories and stores | `categories`, `stores`, `seller_profiles`, with public published projections only. |
| `CartItem` | `carts` and `cart_items`, keyed by stable variant ID rather than array position. |
| `UserProfile` | Supabase Auth identity plus `users`, `roles`, and `user_roles`; client state is display-only. |
| `Order` / `OrderItemSnapshot` | `orders`, `fulfillment_groups`, `order_items`; snapshots remain immutable after product edits or demo cleanup. |
| Reviews and wishlists | `reviews`, `wishlists`, and owner-scoped join rows; review eligibility derives from an order item. |
| Stock operations | `inventory` and append-only `inventory_movements`; all changes go through a transaction and audit actor. |
| Payments and shipment | `payments`, provider event records, `shipments`, and seller-scoped fulfillment state. Never trust a client “paid” flag. |

## Typed service boundary

UI components should depend on a service contract rather than directly deciding authoritative business data. The development adapter may use StoreContext/localStorage; the future Supabase implementation must call authorized server routes or RPCs and validate on the server.

```ts
export interface CatalogService {
  list(input: { query?: string; categoryId?: string; cursor?: string; limit: number }): Promise<{ items: Product[]; nextCursor: string | null }>;
  get(productId: string): Promise<Product | null>;
}

export interface OrderService {
  checkout(input: { idempotencyKey: string; cartId: string; addressId: string; paymentMethod: string }): Promise<{ order: Order; paymentNextAction?: { kind: "redirect" | "qr"; value: string } }>;
  getOwned(orderId: string): Promise<Order | null>;
  advanceFulfillment(input: { orderId: string; expectedStatus: OrderStatus; nextStatus: OrderStatus }): Promise<Order>;
}

export interface InventoryService {
  adjust(input: { variantId: string; delta: number; reason: string }): Promise<{ available: number; movementId: string }>;
}
```

These are proposed boundary shapes, not implemented backend endpoints. The UI must map typed service errors into truthful messages and never show success before a server-confirmed result.

## Security and transaction constraints

- Default-deny RLS for every exposed table; users can access their own profile, cart, wishlist, and orders only.
- Seller access joins store ownership to the verified auth identity. Editable metadata and browser roles never grant admin/seller permissions.
- Admin authorization is server-side per read and mutation; audit actor, reason, timestamp, and affected record.
- Checkout re-reads current price and stock, locks variant inventory consistently, and atomically creates order snapshots and inventory movements.
- Use idempotency keys for checkout, stock movements, and payment events; protect against oversell and duplicate callbacks.
- Keep payment state separate from fulfillment state; verify provider signature, amount, currency, reference, and callback status.
- Demo actions are dev/staging-only and server-authorized once a backend exists; production seed paths fail closed.

## Open design decisions

The architecture proposal calls out open choices for multi-role accounts, seller staff, reserve expiry, COD stock-commit point, return/cancel behavior, USD/KHR exchange source and rounding, shipping quotes, local tax/legal rules, verification/KYC retention, commission and settlements. Do not encode these as business facts until the responsible team reviews them. Current product variant arrays use index-based inventory keys; a backend adapter must map stable IDs and migrate without silently changing cart/order variant meaning.
