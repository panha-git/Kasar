/** @typedef {import("../types/store").Product} Product */
/** @typedef {import("../types/store").SizeOption} SizeOption */
/** @typedef {import("../types/store").ColorOption} ColorOption */

/**
 * @param {string} productId
 * @param {SizeOption[]} sizes
 * @param {ColorOption[]} colors
 * @returns {Record<string, string>}
 */
export function makeVariantIds(productId, sizes, colors) {
  const ids = {};
  sizes.forEach(([size], sizeIndex) => {
    colors.forEach(([color], colorIndex) => {
      ids[`${sizeIndex}:${colorIndex}`] = `${productId}::${encodeURIComponent(size.trim().toLowerCase())}::${encodeURIComponent(color.trim().toLowerCase())}`;
    });
  });
  return ids;
}

/**
 * Normalize a browser catalog record for development preview use. Product origins
 * stored by old local builds are never considered server-authoritative.
 * @param {Product} product
 * @param {Set<string>} knownDemoIds
 * @param {Set<string>} retiredDemoIds
 * @returns {Product}
 */
export function normalizeStoredProduct(product, knownDemoIds, retiredDemoIds) {
  const knownDemo = knownDemoIds.has(product.id) || retiredDemoIds.has(product.id);
  const dataOrigin = product.dataOrigin === "demo" || knownDemo ? "demo" : "local";
  const variantIds = product.variantIds && typeof product.variantIds === "object"
    ? product.variantIds
    : makeVariantIds(product.id, product.sizes, product.colors);

  return {
    ...product,
    dataOrigin,
    demoKey: dataOrigin === "demo" ? product.demoKey ?? (knownDemo ? product.id : undefined) : undefined,
    published: product.published ?? true,
    archived: Boolean(product.archived || retiredDemoIds.has(product.id)),
    variantIds,
  };
}

/**
 * Divide an exact stock total across stable variant keys without losing units.
 * @param {number} requestedStock
 * @param {string[]} variantKeys
 * @returns {Record<string, number>}
 */
export function distributeVariantStock(requestedStock, variantKeys) {
  const stock = Number.isSafeInteger(requestedStock) ? Math.max(0, requestedStock) : 0;
  const base = variantKeys.length ? Math.floor(stock / variantKeys.length) : 0;
  const remainder = variantKeys.length ? stock % variantKeys.length : 0;
  return Object.fromEntries(variantKeys.map((key, index) => [key, base + (index < remainder ? 1 : 0)]));
}
