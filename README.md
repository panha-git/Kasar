# KASAR

KASAR is a Cambodia-first marketplace frontend prototype. It explores product discovery, category browsing, product variants, guest cart and wishlist behavior, local seller previews, and a development-only admin preview.

**Current data is sample or browser-local preview data.** KASAR does not yet connect customer or seller authentication, a shared database, delivery providers, or payment services. Demo listings and orders are never authoritative marketplace records.

## Goals

- Make local product discovery and listing details easy to understand.
- Prepare stable catalog, cart, order, seller, inventory, and payment boundaries for the approved backend architecture.
- Validate the marketplace workflow before accepting real listings, orders, or payments.
- Support English and Khmer when translation ownership and content are ready.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- CSS Modules and shared CSS design tokens
- Browser storage for guest cart, wishlist, view/compare preferences, theme, and development preview state
- Node.js 20.9 or newer, npm

No database or payment SDK is currently configured. No environment variables are required for local development.

## Installation and commands

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run lint       # ESLint
npm test           # Node's built-in unit tests
npx tsc --noEmit   # Type checking
npm run build      # Production build
npm run start      # Serve the production build
```

## Project structure

```text
src/app/                 App Router routes and page metadata
src/components/          Storefront, checkout, seller and admin UI
src/context/             Shared client state and preview actions
src/data/catalog.ts      Category definitions and catalog calculations
src/data/demo-products.ts  Development-only sample products and stores
src/data/demo-commerce.ts  Development-only sample orders and promotions
src/lib/                 Search, product helpers and typed service contracts
src/types/               Shared UI and service model types
docs/product/            Product, interview, workflow and integration proposals
tests/                   Dependency-free unit tests
public/                  Storefront images and icons
```

## Demo data

Run `npm run dev` and open `/admin/demo-data` to add or clear demo products. Adding seeds is repeat-safe. Clearing removes only demo-origin products and their active cart, wishlist, comparison, and recent-view references. Saved order snapshots remain available. KASAR does not call `localStorage.clear()`.

The admin subtree is hidden in production. A production build starts with no demo products, stores, orders, reviews, or promotion records. Product records, account identity, roles, prices, inventory, and orders saved in browser storage are not treated as production records. Guest cart and preference storage remains local and is not an authority for checkout.

## Environment configuration

There are no required environment variables for the current frontend preview. If backend services are added, document server-only secrets in `.env.example`, validate configuration on the server, and never commit `.env*` files or place privileged credentials in `NEXT_PUBLIC_*` variables. Keep the existing admin route restriction until server-side authentication and authorization are implemented.

## Contribution workflow

- Keep `main` deployable and use a short-lived `feat/<topic>` or `refactor/<topic>` branch.
- Open a pull request with its task, user outcome, screenshots for visual changes, commands actually run, and known limitations.
- Review the diff for accessibility, data ownership, migration behavior, and honest user feedback.
- The team has not decided whether to add a `develop` branch; see [the team workflow proposal](docs/product/team-workflow.md).
- Do not commit credentials, personal customer data, seller KYC, or real payment details.

## Deployment on Vercel

1. Import the repository and select the `main` branch.
2. Use the detected Next.js framework settings. The build command is `npm run build`; the install command is `npm ci`.
3. No environment variables are required for the current preview.
4. Confirm that the production deployment returns 404 for `/admin` and that no demo records appear in public catalog data.

Do not enable real checkout or seller/admin mutations until an authenticated server and connected service implementation are deployed and verified.

## Localization

The current interface is English-only. See [the localization plan](docs/localization.md) for an English/Khmer message structure and locale handling proposal. Translation is not implemented yet.

## Known limitations and backend status

- Sign-in, registration, seller application, and role selection are interface previews; they create no account or verified session.
- Catalog edits, orders, inventory, reviews, and admin operations are local development previews only.
- Checkout does not collect card details, process a payment, create a real order, or schedule delivery.
- The typed service interfaces describe integration boundaries only; no Supabase/PostgreSQL adapter, API routes, RLS, audit logs, or transactional inventory implementation exists.
- Seller/customer interviews and the team’s proposed product/workflow decisions remain pending.
- Before launch, add server-side validation and authorization, ownership checks, database migrations, real payment and delivery integrations, operational policies, and end-to-end checks.

See [backend integration](docs/product/backend-integration.md), [demo lifecycle](docs/product/demo-data.md), and [admin preview details](docs/admin-preview.md).
