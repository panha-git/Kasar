# Admin development preview

Open `/admin` while running `npm run dev`. The route returns 404 in production builds. This is a local prototype backed by the same browser `localStorage` state as the marketplace; it does not provide authentication, role checks, shared data, or server operations.

## Working areas

- Overview totals and recent activity are calculated from current orders and products. Sales bars are derived from orders in the last seven calendar days.
- Products support search, category and availability filters, selection, pagination, create, edit, archive and restore. New local preview listings start with zero inventory and are not server-backed real records.
- Inventory restocking distributes the requested whole-number quantity across existing variants without changing the requested total.
- Orders support search, status filtering, details, valid fulfillment progression (`confirmed → packed → shipped → delivered`) and cancellation while confirmed or packed. Cancellation restores only matching product variants.
- Store directory is read only. Customer, seller, promotion, payment, review, report, notification and settings sections explain that server operations are not connected.

## Before deployment

Implement shared database persistence, verified server sessions and role checks for every read and write, seller ownership rules, audit logs and transactional inventory. Add server-side validation and real payment integrations before exposing admin operations. Never use browser storage as an admin credential or authorization source.
