# Demo product lifecycle

## Current browser implementation

- Each sample catalog seed has `dataOrigin: "demo"` and a stable `demoKey` equal to its exact catalog seed ID.
- Legacy localStorage records are classified by exact known demo IDs. Unknown browser-created records are retained as `local`, never treated as server records, and never removed by demo cleanup.
- Retired winter seed IDs migrate to archived demo records, keeping any historical snapshots while removing them from public listings.
- Add is development-only, skips existing seed IDs/keys, and does not replace a modified seed record.
- Clear confirms the affected demo product count, removes only demo-origin products, and removes their active cart, wishlist, comparison, and recent-view references. Historical local order snapshots remain untouched.
- Product state persists through the existing store key. A saved empty array remains empty after reload; adding demo products again is explicit.
- Production does not read or write browser products, orders, reviews, promotions, or profile identity. It starts without demo products, stores, or transactions. Guest cart and non-sensitive view preferences remain local and never become authoritative prices, inventory, accounts, or orders.

## Backend implementation requirements

Follow the backend architecture proposal: stable `demo_key` unique within the product seed source; server authorization and development/staging environment check for every seed/clear request; idempotent insert; preserve edited records and all real rows; archive/hide affected seed products transactionally; clean ephemeral cart/wishlist rows; preserve order snapshots and financial history; write an audit entry with actor, environment, count, and timestamp. Production seed endpoints and scripts must fail closed.

## Verification scenarios

- Seed once, seed twice, and verify inserted/skipped counts and stable IDs.
- Edit a seeded product, seed again, and verify the edit remains.
- Create a non-seed product, clear demo records, and verify the non-seed product and seller/store data remain.
- Put demo items in cart, wishlist, compare, and recently viewed; clear and verify those references are removed.
- Keep a demo order, clear its product, and verify the immutable order snapshot remains.
- Reload after clear and verify no automatic seed regeneration; explicitly add again and verify safe re-seeding.
- Production build has no admin/demo route access, no initial demo catalog or browser-order statistics, and no local checkout success.
- Backend tests: repeated requests, unauthorized caller, concurrent seed/clear calls, transaction rollback, and audit evidence.
