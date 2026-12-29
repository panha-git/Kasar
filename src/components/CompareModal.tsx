"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";

/**
 * Side-by-side comparison modal for up to 3 products from the same category:
 * photo, price, variants (colours & sizes), seller, and delivery fee.
 */
export function CompareModal() {
  const {
    compareIds,
    compareOpen,
    setCompareOpen,
    products,
    stores,
    categories,
    removeFromCompare,
    clearCompare,
    addToCart,
  } = useStore();

  const items = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const storeMap = new Map(stores.map((s) => [s.id, s]));
  const catName =
    items.length > 0
      ? categories.find((c) => c.id === items[0].category_id)?.name_en ?? ""
      : "";

  return (
    <ModalDialog
      open={compareOpen && items.length > 0}
      onClose={() => setCompareOpen(false)}
      labelledBy="compare-modal-title"
      variant="modal"
    >
      <div className="cmp-shell">
        <div className="cmp-header">
          <div>
            <h2 id="compare-modal-title" className="cmp-title">
              Compare products
            </h2>
            <p className="cmp-sub">
              {catName} · Side-by-side sample catalog details
            </p>
          </div>
          <div className="cmp-header-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={clearCompare}
            >
              Clear all
            </button>
            <button
              type="button"
              className="icon-close-btn"
              aria-label="Close comparison"
              onClick={() => setCompareOpen(false)}
            >
              <UiIcon name="close" size={18} />
            </button>
          </div>
        </div>

        <div className="cmp-scroll">
          <table className="cmp-table">
            <thead>
              <tr>
                <th scope="col" className="cmp-label-col">
                  Feature
                </th>
                {items.map((p) => (
                  <th key={p.id} scope="col" className="cmp-item-col">
                    <div className="cmp-item-head">
                      <button
                        type="button"
                        className="cmp-remove-link"
                        onClick={() => removeFromCompare(p.id)}
                        aria-label={`Remove ${p.title} from comparison`}
                      >
                        Remove
                      </button>
                      <Link
                        href={`/product/${p.id}`}
                        className="cmp-photo-link"
                        onClick={() => setCompareOpen(false)}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.photo} alt={p.title} className="cmp-photo" />
                      </Link>
                      <Link
                        href={`/product/${p.id}`}
                        className="cmp-item-title"
                        onClick={() => setCompareOpen(false)}
                      >
                        {p.title}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Price</th>
                {items.map((p) => (
                  <td key={p.id} className="cmp-price-cell">
                    ${p.base}
                    <span className="cmp-muted-note"> (sample)</span>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Colours</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <div className="cmp-swatch-list">
                      {p.colors.map(([name, hex]) => (
                        <span key={name} className="cmp-swatch-pill" title={name}>
                          <span
                            className="cmp-swatch-dot"
                            style={{ backgroundColor: hex }}
                          />
                          <span>{name}</span>
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Sizes</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <span className="cmp-text-val">
                      {p.sizes.map((s) => s[0]).join(", ")}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Seller</th>
                {items.map((p) => {
                  const store = storeMap.get(p.store_id);
                  return (
                    <td key={p.id}>
                      <div className="cmp-seller-val">
                        <strong>{store?.name ?? "Cambodian Seller"}</strong>
                        <span className="cmp-muted-note">
                          {store?.city ?? "Cambodia"}
                          {store?.verified ? " · Sample verified" : ""}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row">Delivery fee</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <span className="cmp-text-val">
                      ${p.deliveryFee} (free over ${p.freeDeliveryOver})
                    </span>
                    <div className="cmp-muted-note">{p.deliveryEstimate}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Action</th>
                {items.map((p) => (
                  <td key={p.id}>
                    <button
                      type="button"
                      className="btn btn-plum btn-sm cmp-add-btn"
                      onClick={() => addToCart(p.id, 0, 0, 1)}
                    >
                      Add to cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </ModalDialog>
  );
}
