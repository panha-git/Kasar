"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";

/**
 * Small floating compare bar that appears ONLY after at least 1 product is selected.
 */
export function CompareBar() {
  const {
    compareIds,
    products,
    categories,
    removeFromCompare,
    clearCompare,
    setCompareOpen,
  } = useStore();

  if (compareIds.length === 0) return null;

  const selected = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (selected.length === 0) return null;

  const catName =
    categories.find((c) => c.id === selected[0].category_id)?.name_en ??
    "Category";

  return (
    <div
      className="compare-bar-wrap"
      role="region"
      aria-label="Product comparison bar"
    >
      <div className="compare-bar">
        <div className="compare-bar-items">
          <div className="compare-bar-meta">
            <span className="compare-bar-count">
              Compare ({selected.length}/3)
            </span>
            <span className="compare-bar-cat">{catName}</span>
          </div>

          <div className="compare-bar-thumbs">
            {selected.map((p) => (
              <div key={p.id} className="compare-thumb-chip">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.photo} alt={p.title} />
                <button
                  type="button"
                  className="compare-thumb-remove"
                  aria-label={`Remove ${p.title} from compare`}
                  onClick={() => removeFromCompare(p.id)}
                >
                  <UiIcon name="close" size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="compare-bar-actions">
          <button
            type="button"
            className="compare-clear-btn"
            onClick={clearCompare}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn btn-plum btn-sm"
            onClick={() => setCompareOpen(true)}
            disabled={selected.length < 2}
          >
            {selected.length < 2 ? "Pick 1 more" : "Compare now"}
          </button>
        </div>
      </div>
    </div>
  );
}
