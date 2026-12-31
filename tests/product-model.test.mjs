import test from "node:test";
import assert from "node:assert/strict";
import {
  distributeVariantStock,
  makeVariantIds,
  normalizeStoredProduct,
} from "../src/lib/product-model.mjs";

const knownDemoIds = new Set(["seed-chair"]);
const retiredDemoIds = new Set(["old-winter-coat"]);

function product(id, extra = {}) {
  return {
    id,
    dataOrigin: "real",
    store_id: "store-a",
    category_id: "cat-a",
    title: "Sample item",
    photo: "/item.jpg",
    variants: [],
    published: true,
    icon: "i-bag",
    featured: false,
    rating: null,
    reviews: 0,
    base: 10,
    sku: "SAMPLE",
    material: "Canvas",
    desc: "Sample description",
    sizeLabel: "Size",
    sizes: [["Standard", 0]],
    colors: [["Natural", "#ffffff", "#f5f5f5"]],
    stock: 0,
    variantStock: { "0:0": 0 },
    variantIds: {},
    deliveryFee: 0,
    freeDeliveryOver: 50,
    deliveryEstimate: "Preview only",
    returnPolicy: "Preview only",
    specs: [],
    ...extra,
  };
}

test("variant IDs are stable and encode normalized options", () => {
  const options = [["Large / XL", 0]];
  const colors = [["Forest Green", "#123456", "#eeeeee"]];
  const ids = makeVariantIds("seed-chair", options, colors);

  assert.deepEqual(ids, {
    "0:0": "seed-chair::large%20%2F%20xl::forest%20green",
  });
  assert.deepEqual(makeVariantIds("seed-chair", options, colors), ids);
});

test("browser records never retain a server-authoritative origin", () => {
  assert.equal(normalizeStoredProduct(product("custom-item"), knownDemoIds, retiredDemoIds).dataOrigin, "local");
  assert.equal(normalizeStoredProduct(product("seed-chair"), knownDemoIds, retiredDemoIds).dataOrigin, "demo");
});

test("retired campaign demos stay identifiable and are hidden", () => {
  const saved = normalizeStoredProduct(product("old-winter-coat"), knownDemoIds, retiredDemoIds);

  assert.equal(saved.dataOrigin, "demo");
  assert.equal(saved.archived, true);
  assert.equal(saved.demoKey, "old-winter-coat");
});

test("variant stock distribution preserves the requested total", () => {
  const stock = distributeVariantStock(8, ["0:0", "0:1", "1:0"]);

  assert.deepEqual(stock, { "0:0": 3, "0:1": 3, "1:0": 2 });
  assert.equal(Object.values(stock).reduce((sum, value) => sum + value, 0), 8);
});

test("invalid stock inputs distribute zero and empty variants stay empty", () => {
  assert.deepEqual(distributeVariantStock(-3, ["0:0"]), { "0:0": 0 });
  assert.deepEqual(distributeVariantStock(4, []), {});
  assert.deepEqual(distributeVariantStock(2.5, ["0:0"]), { "0:0": 0 });
});
