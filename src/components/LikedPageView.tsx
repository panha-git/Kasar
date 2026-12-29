"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { UiIcon } from "@/components/Icons";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

export function LikedPageView() {
  const {
    products,
    categories,
    wishlist,
    viewedIds,
    clearSavedLikesAndViews,
  } = useStore();

  const likedProducts = useMemo(
    () =>
      wishlist
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [wishlist, products]
  );

  // "You may also like" based on the categories of liked and recently viewed items
  const recommendations = useMemo(() => {
    const likedSet = new Set(wishlist);
    const interestIds = [...wishlist, ...viewedIds];
    if (interestIds.length === 0) return [];

    const categoryWeight = new Map<string, number>();
    for (const id of interestIds) {
      const prod = products.find((p) => p.id === id);
      if (!prod) continue;
      const weight = likedSet.has(id) ? 2 : 1;
      categoryWeight.set(
        prod.category_id,
        (categoryWeight.get(prod.category_id) ?? 0) + weight
      );
    }

    return products
      .filter((p) => !likedSet.has(p.id) && categoryWeight.has(p.category_id))
      .sort(
        (a, b) =>
          (categoryWeight.get(b.category_id) ?? 0) -
            (categoryWeight.get(a.category_id) ?? 0) ||
          Number(b.featured) - Number(a.featured)
      )
      .slice(0, 4);
  }, [products, wishlist, viewedIds]);

  const savedCategoryNames = useMemo(() => {
    const ids = new Set<string>();
    for (const pid of [...wishlist, ...viewedIds]) {
      const prod = products.find((p) => p.id === pid);
      if (prod) ids.add(prod.category_id);
    }
    return categories
      .filter((c) => ids.has(c.id))
      .map((c) => c.name_en);
  }, [wishlist, viewedIds, products, categories]);

  const hasSavedData = wishlist.length > 0 || viewedIds.length > 0;

  return (
    <main className="wrap category-page-wrap">
      <div className="pdp-topbar">
        <Link href="/#categories" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to categories</span>
        </Link>
        <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
          Sample data
        </span>
      </div>

      <div className="category-page-head">
        <div>
          <h1 className="page-heading">Liked</h1>
          <p className="page-sub">
            {likedProducts.length}{" "}
            {likedProducts.length === 1 ? "saved item" : "saved items"}
          </p>
        </div>
      </div>

      {/* Clear disclosure of what is saved in browser + clear control */}
      <section className="saved-data-notice" aria-label="Saved browser data">
        <div>
          <strong className="saved-data-title">Saved in this browser</strong>
          <p className="saved-data-desc">
            {hasSavedData
              ? `We store your ${wishlist.length} liked ${wishlist.length === 1 ? "item" : "items"} and ${viewedIds.length} recently viewed ${viewedIds.length === 1 ? "item" : "items"} locally in this browser so your likes stay after refresh and power "You may also like".`
              : "Nothing is currently saved. When you heart or view products, they are stored locally in this browser and can be cleared anytime."}
          </p>
        </div>
        {hasSavedData && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={clearSavedLikesAndViews}
          >
            Clear saved data
          </button>
        )}
      </section>

      {likedProducts.length === 0 ? (
        <div className="empty-state-card">
          <h2>No liked items yet</h2>
          <p>
            Tap the heart on any product card or product page to save it here.
          </p>
          <Link
            href="/#categories"
            className="btn btn-plum"
            style={{ textDecoration: "none" }}
          >
            Browse categories
          </Link>
        </div>
      ) : (
        <section className="home-product-grid" aria-label="Liked products">
          {likedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}

      {recommendations.length > 0 && (
        <section
          className="recommendations-section"
          aria-labelledby="also-like-heading"
        >
          <div className="section-head" style={{ marginTop: 40 }}>
            <div>
              <h2 id="also-like-heading" className="section-title">
                You may also like
              </h2>
              <p className="section-sub">
                Based on your liked and viewed categories:{" "}
                {savedCategoryNames.join(", ")}
              </p>
            </div>
          </div>

          <div className="home-product-grid">
            {recommendations.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
