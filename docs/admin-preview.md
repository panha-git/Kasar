# Admin development preview

Run npm install and npm run dev, then open http://localhost:3000/admin. This is a local-only prototype, deliberately unavailable in production. It uses the existing StoreContext and browser-local demo data. It never grants a real admin role.

## Manual verification
- Overview metrics update after restocking or advancing an order.
- Search products by title or SKU, stores by name or city, and orders by ID.
- Order status filter and Clear filters work; advance confirmed → packed → shipped → delivered; cancelled orders cannot advance.
- Restock +5 adds exactly five units across variants, including products with more than five variants.
- Reorder preserves quantities and does not substitute missing variants; partial availability is reported.
- Checkout rejects missing products, invalid variant quantities and aggregate stock overages.
- Verify refresh preserves existing localStorage data, mobile horizontal table scrolling, and keyboard focus.
- Run npm run lint and npm run build before merging. Production /admin must return 404.

## Before deployment
Implement a shared database, verified server sessions, admin authorization for every read and mutation, seller ownership restrictions, audit logs, proper user/store management, real payment integrations and transactional inventory. Do not remove the development-only gate before those controls are implemented.
