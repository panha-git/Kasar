# English and Khmer localization plan

The current interface ships English copy only. This document prepares a translation structure; it does not claim Khmer support is implemented or approved.

## Proposed structure

Use stable message keys grouped by feature rather than translating full components:

```text
src/i18n/
  messages/
    en.ts
    km.ts
  locale.ts
```

Start with shared navigation, catalog, product, cart, checkout, seller-preview, and accessibility text. Keep product titles, store names, SKU values, and user-provided listing content as data. Do not use translated copy as entity IDs or route identifiers.

## Locale behavior

- English is the current default and the current `<html lang="en">` value.
- Once Khmer copy is reviewed, add an explicit language switch and set the document `lang` to the active locale.
- Store only a non-sensitive language preference in browser storage or a preference cookie. Do not put identity or authorization information in locale state.
- Keep current routes and existing `kesar_*` storage keys stable. Add locale prefixes only if the product team chooses that routing model.
- Format dates and amounts with `Intl` and an explicit currency. Do not infer USD/KHR conversion, tax, or rounding behavior; those choices need a product/backend decision.
- Translate error, empty, disabled, and unavailable states as well as primary actions. Preserve keyboard labels and screen-reader meaning in both languages.

## Translation workflow

1. Product owner approves the source English meaning and customer promise.
2. Khmer copy is reviewed by a fluent speaker familiar with local commerce terminology.
3. A second reviewer checks layout, font rendering, mixed-script names, amounts, and mobile navigation.
4. Tests verify that each required message key exists in both locales and that locale changes do not alter entity IDs or permissions.

Until this work is complete, the UI should continue to identify itself as English-only and avoid implying that Khmer support is available.
