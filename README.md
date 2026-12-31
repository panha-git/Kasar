# KESAR — Cambodian Marketplace

KESAR is a Cambodia-first digital marketplace project intended to help buyers discover local products and merchants manage listings, inventory and orders.

**Status: development prototype.** The current application uses browser-local state and simulated commerce flows. The deployed preview is not a production marketplace: do not enter real customer information, accept payments or promise fulfillment. Real authentication, shared database, secure APIs and operational approvals are still required.

- [Website preview](https://kasar-three.vercel.app)
- [Product documentation](docs/product/README.md)
- [Contributor guide](CONTRIBUTING.md)
- [GitHub invitations](https://github.com/panha-git/Kasar/invitations) (only for invited collaborators)

## Quick start

Use Git, Node.js 22 LTS (proposed development baseline), and npm. The repository contains a package-lock.json; install from the lockfile.

```bash
git clone https://github.com/panha-git/Kasar.git
cd Kasar
npm ci
npm run dev
```

Open http://localhost:3000. The current prototype uses synthetic development data; never import private customer or seller information.

## Development checks

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

Run the start command after a successful build to inspect the production build locally. Admin routes intentionally return not found outside development until proper authorization exists. Do not remove that protection.

## Architecture

| Layer | Current / proposed |
| --- | --- |
| App | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS and CSS modules |
| Data | Current client-side StoreContext and demo catalog |
| Backend | Proposed Supabase Auth, PostgreSQL, Storage and authorized server routes; not connected by this README |
| Hosting | Vercel preview; separate staging and production planned |

```text
src/app/          Pages and layouts
src/components/   Marketplace and admin UI
src/context/      Prototype state
src/data/         Demo catalog data
src/lib/          Shared helpers and service contracts
src/types/        Shared domain types
docs/product/     Product brief, MVP, interviews and backend contract
```

## Contributing

Use short-lived branches, small pull requests, one linked task and peer review. Never commit secrets, personal records or production exports. See CONTRIBUTING.md for review and quality expectations. The main branch remains the deployment source; actual branch-protection settings require owner verification.

## Project milestones

1. Validate customer and seller problems and agree on the smallest MVP.
2. Confirm data model, basic user flows and staging setup.
3. Implement secure identity, catalog, inventory and order workflows.
4. Test permissions, failure cases, mobile usability and deployment recovery.
5. Run an approved closed pilot before any commercial launch.

See the [product docs](docs/product/README.md) for detailed plans. They are proposals, not verified launch results.

## License and security

A public repository does not automatically grant reuse rights. The owner/team must decide the license and ownership terms before promising reuse rights. Report security concerns privately to the repository owner; do not post credentials, private data or exploit details in public issues.
