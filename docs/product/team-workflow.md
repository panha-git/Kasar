# Team responsibilities and collaboration proposal

**Status:** Role mapping comes from the founder brief. The working agreement below is proposed and not represented as approved by the team.

## Responsibilities

- **Panha — Leader, product direction, and admin development:** set product priorities, define requirements, lead seller/customer validation, make product decisions, and develop admin tooling.
- **Nuvath — Frontend development:** Next.js, TypeScript, Tailwind UI, responsive pages, accessibility, and frontend integration.
- **Tra (Suntra) — Backend, database, and authentication:** Supabase/PostgreSQL model and migrations, secure auth/RLS, APIs, server validation, and transaction correctness.

## Working agreement proposal

- Keep tasks in the shared tracker with one owner, a checkable outcome, priority, and blocker note.
- Suggested workflow: Backlog → Ready → In Progress → Review → Testing → Done.
- Raise blockers as soon as work is blocked; include the affected task, what was tried, what decision/access is needed, and who can unblock it.
- Hold a weekly progress review. Check-in time, primary communication channel, and escalation window remain team decisions; none are recorded as confirmed here.
- Record decisions that affect product scope, schema, security, payments, or customer promises, with owner and date.

## Git collaboration proposal

- Keep `main` deployable and do not commit directly to it.
- Use short-lived `feat/<topic>` branches and pull requests with a linked task, summary, screenshots for visual changes, test results, and known limitations.
- Require a teammate review and CI checks before merge; the author resolves comments and verifies the final diff.
- The Team HQ proposes both `main` and `develop`, but the repository currently has no `develop` branch. Decide as a team whether to add it; do not assume it exists. Until then, target reviewed PRs at `main`.
- Do not commit secrets, private customer data, seller KYC, local databases, or generated personal test records.

## Review and blocker workflow

1. Author posts scope, evidence, and risks in the PR.
2. Reviewer checks behavior, accessibility, authorization boundary, data migration/backward compatibility, and rollback implications.
3. CI and manual checks run; failures are recorded with reproduction steps.
4. Author fixes or documents intentionally deferred work; reviewer rechecks changed areas.
5. Merge only after required review and checks; report a blocker with owner and next decision instead of silently widening scope.

## Definition of Done

- User outcome and acceptance checks are met; assumptions and limitations are labeled.
- No existing storefront behavior was unnecessarily removed or redesigned.
- Validation exists at the authoritative server boundary for sensitive data and operations.
- Loading, success, error, disabled, empty, focus, and keyboard behavior are handled where relevant.
- Tests/checks pass and results are recorded accurately; no test is claimed without execution.
- PR diff is reviewed, no secrets/PII included, and docs/contracts are updated where needed.

## Testing checklist

- **Catalog:** search, category, sort/filter, empty results, archived/unpublished exclusion, product details, keyboard focus, mobile layout.
- **Product:** images, variant mapping, quantity, invalid/zero stock, wishlist/compare, missing product, seller link.
- **Cart/checkout:** totals, promo validation, stock recheck, aggregate duplicate lines, unavailable variant, duplicate submission, failed payment, order confirmation.
- **Account:** signup/sign-in validation, session ownership, sign-out, address ownership, order history access.
- **Seller:** application status, own-store access, product/variant changes, stock adjustment, order ownership, fulfillment transitions.
- **Admin:** unauthorized access denied server-side; counts reconcile; confirmation on destructive actions; audit entry; real/demo separation; no production demo seed.
- **Operations:** responsive breakpoints, empty/loading/error state, contrast, keyboard-only navigation, screen-reader labels, persistence/migration, build and lint.
- **Automated checks:** run `npm test`, `npm run lint`, `npx tsc --noEmit`, and `npm run build`; record only commands that actually passed.

## Pending evidence and decisions

No interviews have been completed in this repository context. The pilot segment, policies, recurring check-in, communication channel, `develop` branch decision, and MVP scope still need team/customer validation.
