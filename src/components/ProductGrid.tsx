"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";

export function ProductGrid() {
  const { filteredProducts, resetFilters } = useStore();

  if (filteredProducts.length === 0) {
    return (
      <div
        className="surface-card"
        style={{
          marginTop: 18,
          textAlign: "center",
          padding: "46px 20px",
        }}
      >
        <h3 style={{ margin: "0 0 6px", fontSize: "1.1rem", fontWeight: 800 }}>
          No products match your current filters
        </h3>
        <p style={{ margin: "0 0 16px", color: "var(--mute)", fontSize: "0.9rem" }}>
          Try clearing your search query or switching back to all categories and stores.
        </p>
        <button type="button" className="btn btn-plum" onClick={resetFilters}>
          Reset all filters
        </button>
      </div>
    );
  }

  return (
    <section className="product-grid" aria-label="Product catalog">
      {filteredProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
