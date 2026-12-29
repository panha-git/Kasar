"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { CategoryGlyph, UiIcon } from "@/components/Icons";
import type { SortOption } from "@/types/store";

export function CategoryBar() {
  const {
    categories,
    stores,
    products,
    filteredProducts,
    selectedCategory,
    setSelectedCategory,
    selectedStore,
    setSelectedStore,
    onlyFeatured,
    setOnlyFeatured,
    onlyInStock,
    setOnlyInStock,
    sortBy,
    setSortBy,
    search,
    resetFilters,
  } = useStore();

  const activeStoreObj = selectedStore
    ? stores.find((s) => s.id === selectedStore)
    : null;

  const hasActiveFilters = Boolean(
    selectedCategory || selectedStore || onlyFeatured || onlyInStock || search.trim()
  );

  return (
    <section aria-label="Browse by category and filters">
      <div className="section-head">
        <div>
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-sub">
            Select a department to filter the collection instantly.
          </p>
        </div>
        {selectedCategory && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSelectedCategory(null)}
          >
            Show all categories
          </button>
        )}
      </div>

      <div className="cat-grid">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category_id === cat.id).length;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className="cat-card"
              aria-pressed={active}
              onClick={() => setSelectedCategory(active ? null : cat.id)}
            >
              <span
                className="cat-ico-box"
                style={{ backgroundColor: cat.bg }}
                aria-hidden="true"
              >
                <CategoryGlyph icon={cat.icon} size={22} />
              </span>
              <span>
                <span className="cat-name" style={{ display: "block" }}>
                  {cat.name_en}
                </span>
                <span className="cat-count" style={{ display: "block" }}>
                  {count} products
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {activeStoreObj && (
        <div
          className="surface-card"
          style={{
            marginTop: 16,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            background: "var(--plum-soft)",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {activeStoreObj.verified ? (
                <span className="verified-pill verified-pill-inline">
                  Verified seller
                </span>
              ) : (
                <span className="pill-badge pill-soft">Not verified</span>
              )}
              <strong style={{ fontSize: "1.02rem" }}>{activeStoreObj.name}</strong>
              <span style={{ color: "var(--mute)", fontSize: "0.84rem" }}>
                {activeStoreObj.handle} · {activeStoreObj.city}
              </span>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: "0.86rem", color: "var(--mute)" }}>
              {activeStoreObj.description}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSelectedStore(null)}
          >
            Exit Store View
          </button>
        </div>
      )}

      <div className="toolbar" id="catalog-section">
        <div className="toolbar-group">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: "0.84rem",
              fontWeight: 700,
              color: "var(--mute)",
              marginRight: 4,
            }}
          >
            <UiIcon name="sliders" size={15} />
            <span>
              {filteredProducts.length} of {products.length} items
            </span>
          </span>

          <button
            type="button"
            className="chip"
            aria-pressed={onlyFeatured}
            onClick={() => setOnlyFeatured(!onlyFeatured)}
          >
            Featured
          </button>

          <button
            type="button"
            className="chip"
            aria-pressed={onlyInStock}
            onClick={() => setOnlyInStock(!onlyInStock)}
          >
            In Stock Only
          </button>

          <select
            className="select-control"
            aria-label="Filter by store"
            value={selectedStore ?? ""}
            onChange={(e) => setSelectedStore(e.target.value || null)}
          >
            <option value="">All Stores ({stores.length})</option>
            {stores.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="toolbar-group">
          <label
            htmlFor="catalog-sort"
            style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--mute)" }}
          >
            Sort:
          </label>
          <select
            id="catalog-sort"
            className="select-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="reviews">Most Reviewed</option>
          </select>
        </div>
      </div>
    </section>
  );
}
