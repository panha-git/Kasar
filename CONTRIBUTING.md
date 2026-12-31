# Contributing to KESAR

## Before starting
- Read the product brief and MVP scope in docs/product.
- Join the team's Notion workspace and agree on a role and one task.
- If write access is required, ask the repository owner for an individual invitation.
- Install with npm ci and run the project locally using the README.
- Never share passwords, tokens, payment information or real customer data.

## Workflow
1. Update your local main branch.
2. Create a feature branch, e.g. feat/catalog-search or fix/cart-validation.
3. Make small changes with clear commit messages.
4. Run npm run lint, npx tsc --noEmit and npm run build.
5. Open a pull request targeting main and include task reference, test evidence, screenshots when applicable and limitations.
6. Request teammate review; address comments before merge.

Do not push directly to main. Do not bypass current admin restrictions or enable real transactions before server-side permissions and operational approvals exist.

## Definition of done
- Acceptance criteria and error states are covered.
- Tests and checks actually run are recorded; failures are not hidden.
- Authorization and sensitive data handling are reviewed for affected features.
- UI works on relevant mobile and desktop layouts.
- Documentation and migrations are updated if needed.
- A teammate reviews the PR; deployment/rollback implications are documented.

## Naming
PascalCase components; camelCase functions/variables; kebab-case route names; snake_case database fields. Use descriptive branch names and commits (feat, fix, docs, test, chore).

## Security
Do not commit secrets, .env files containing credentials, real identity documents, payment data or production database exports. Report security issues privately to the repository owner.
