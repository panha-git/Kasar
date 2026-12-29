"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { UiIcon } from "@/components/Icons";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

type CategorySort = "featured" | "price-asc" | "price-desc";

export function CategoryPageView() {
  const params = useParams<{ id: string }>();
  const { categories, products } = useStore();
  const [sortBy, setSortBy] = useState<CategorySort>("featured");

  const categoryId = typeof params?.id === "string" ? params.id : "";
  const category = categories.find((c) => c.id === categoryId) ?? null;

  const categoryProducts = useMemo(() => {
    if (!category) return [];
    const list = products.filter((p) => p.category_id === category.id);
    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.base - b.base);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.base - a.base);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [category, products, sortBy]);

  if (!category) {
    return (
      <main className="wrap category-page-wrap">
        <div className="empty-state-card">
          <h1>Category not found</h1>
          <p>Choose one of the six Kesar categories to browse products.</p>
          <Link
            href="/#categories"
            className="btn btn-plum"
            style={{ textDecoration: "none" }}
          >
            View all categories
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap category-page-wrap">
      <div className="pdp-topbar">
        <Link href="/#categories" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>All categories</span>
        </Link>

        <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
          Sample data
        </span>
      </div>

      <div className="category-page-head">
        <div>
          <h1 className="page-heading">{category.name_en}</h1>
          <p className="page-sub">
            {categoryProducts.length}{" "}
            {categoryProducts.length === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="toolbar-group">
          <label
            htmlFor="cat-sort"
            style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--mute)" }}
          >
            Sort
          </label>
          <select
            id="cat-sort"
            className="select-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CategorySort)}
          >
            <option value="featured">Curated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Clean category switcher */}
      <nav className="category-switch-bar" aria-label="Switch category">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.id}`}
            className="chip"
            aria-current={cat.id === category.id ? "page" : undefined}
            aria-pressed={cat.id === category.id}
            style={{ textDecoration: "none" }}
          >
            {cat.name_en}
          </Link>
        ))}
      </nav>

      {categoryProducts.length === 0 ? (
        <div className="empty-state-card">
          <h2>No products found</h2>
          <p>There are no items listed in {category.name_en} right now.</p>
          <Link
            href="/#categories"
            className="btn btn-plum"
            style={{ textDecoration: "none" }}
          >
            Explore other categories
          </Link>
        </div>
      ) : (
        <section className="home-product-grid" aria-label={`${category.name_en} products`}>
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </main>
  );
}
