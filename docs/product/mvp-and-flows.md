# MVP scope, flows, and acceptance checks

**Status:** Working proposal for review by Panha, Nuvath, and Tra. The Notion task tracker still marks the MVP acceptance-criteria task Ready; this file does not imply team approval.

## Must have

| Feature | Critical acceptance criteria |
| --- | --- |
| Customer catalog, categories, and search | Published products only; search and category links work by keyboard and touch; empty state appears when no products match; each product has stable ID, seller, price, image, variants, and truthful availability. |
| Customer account and addresses | Server-authenticated identity; users can only read/edit their own profile and addresses; invalid fields show specific errors; sign-out clears the verified session. Until backend work lands, show the interface as a prototype and do not claim authentication. |
| Seller onboarding and store | Seller application has server validation and an explicit review state; store ownership is checked server-side; no client/localStorage role can grant seller permissions. |
| Seller catalog and inventory | Authorized seller can create/edit their own listings; variant IDs remain stable; stock changes are recorded and cannot go negative; unpublished/archived items are absent from public catalog. |
| Cart and checkout | Cart quantity cannot exceed current variant availability; checkout rechecks prices/stock on the server; one idempotency key cannot create duplicate orders; failed checkout leaves cart and inventory unchanged. |
| Orders and fulfillment | Buyer sees only owned orders; seller sees only their fulfillment groups; only confirmed → packed → shipped → delivered is allowed; cancellation rules are explicit and inventory movement is transactional. |
| Admin operations | Server-verified role on every action; metrics reconcile to persisted orders and currency; every manual stock, seller, and demo-data operation is auditable. Current browser admin is development-only. |
| Demo catalog controls | Development/staging only; stable demo keys; repeat seed skips existing records; clear affects only demo-origin products and their active references; order snapshots remain. Production has no seed products or fake transactions. |
| Localization and payments | Currency is explicit; USD/KHR conversion and rounding policy is approved; Khmer/English copy can be switched; payment success comes only from verified provider response. Until integration, payment actions state unavailable. |

## Should have

- Store filters, saved wishlist, product comparison, order notifications, reviews from eligible purchases, seller analytics, and admin export/report tools.
- Responsive accessibility checks for catalog, product details, cart, checkout, seller forms, and admin tables.

## Later

- Personalized recommendations, loyalty/subscriptions, international shipping, owned delivery fleet, advanced seller promotion tools, and multi-country expansion. Validate core marketplace behavior first.

## Exclusions from first pilot

No unsupported payment success, public self-service admin access, automatic seller verification, unreviewed KYC collection, fake testimonials, fake transactions, or complex regulated/perishable goods without the necessary operational and legal controls.

## Customer flow

Discover → search/category → inspect product and store → choose a valid variant and quantity → add to cart → review item price, delivery, and supported payment options → submit checkout → receive an order ID only after server confirmation → track fulfillment → request eligible cancellation/support → review only after an eligible purchase.

## Seller flow

Apply → receive a real review decision → create store profile → submit listing with category, price, images, variants, and stock → publish after validation → receive an order for owned store → accept/pack/ship through valid transitions → reconcile stock and settlement → handle customer support and returns.

## Admin flow

Verify admin session and permission → view server-derived overview → inspect a queue → open record details → perform an authorized action with confirmation → record actor/reason/audit event → show success only after server transaction commits. The existing prototype flow runs locally in development only.
