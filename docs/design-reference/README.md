# KASAR design reference

This folder is the offline visual handoff for developers and Codex when Figma MCP is unavailable.

## Approved assets (pending export)

| File | Purpose | Status |
| --- | --- | --- |
| homepage-desktop.png | Desktop storefront | Pending |
| homepage-mobile.png | Mobile storefront | Pending |
| product-details.png | Product detail screen | Pending |
| me-center.png | Customer account screen | Pending |
| seller-center.png | Seller experience | Pending |
| admin-dashboard.png | Admin experience | Pending |
| kasar-logo.svg | Approved vector logo | Pending |
| design-tokens.md | Verified colors, typography, spacing and states | Pending |

These are intended filenames, not existing assets. Do not treat missing files or mockups as approved designs.

## Export and review

1. Open the approved Figma file and select individual frames.
2. Export each frame as PNG at 2x; export the approved logo as SVG.
3. Add exports here with the Figma file link, node IDs, export date, and approval status. Only commit assets authorized for this public repository; keep private material elsewhere.
4. Record exact design tokens from the approved design and compare against the existing code.
5. Review the exports with the project lead before treating them as the source of truth.

## Implementation rules

- Prefer approved local exports when Figma is unavailable; otherwise preserve existing design tokens and UI components.
- Keep the yellow Romduol-inspired brand direction and K letter logo concept; do not invent an approved vector or exact color values.
- Reuse existing shadcn/ui components where present; support mobile, tablet, desktop, light and dark modes, English and Khmer, and accessible controls.
- Display KHR according to an approved currency policy; never silently reinterpret existing USD values as KHR.
- Preserve existing features, real-data boundaries, authentication and authorization. Never fabricate customer data or payment results.
- Continue unrelated unblocked work when design assets are missing. Document assumptions and mark visual fidelity as unverified until the actual references are available.
- Compare implementation screenshots with approved exports where browser tooling is available.
- Do not overwrite uncommitted work, merge or deploy without approval.

## Current blocker

The Figma MCP Starter limit was reported as reached. The original file key and actual exported frames have not been supplied here. No images or logo are included in this initial handoff.
