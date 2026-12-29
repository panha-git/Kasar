"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

const NEW_ARRIVAL_IDS = [
  "p_solis_dress",
  "p_loom_overshirt",
  "p_stride_runner",
  "p_bot_serum",
  "p_vanta_lamp",
  "p_aurum_watch",
  "p_stride_tote",
  "p_vanta_mug",
];

const POPULAR_FASHION_IDS = [
  "p_solis_trench",
  "p_loom_tee",
  "p_stride_loafer",
  "p_solis_knit",
];

export function KesarApp() {
  const { categories, products, search, setSearch } = useStore();
  const query = search.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!query) return null;
    const matchingCategories = categories.filter((cat) =>
      cat.name_en.toLowerCase().includes(query)
    );
    const matchingCategoryIds = new Set(matchingCategories.map((c) => c.id));
    const matchingProducts = products.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        matchingCategoryIds.has(p.category_id)
    );
    return { matchingCategories, matchingProducts };
  }, [categories, products, query]);

  const newArrivals = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return NEW_ARRIVAL_IDS.map((id) => map.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p)
    );
  }, [products]);

  const popularFashion = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return POPULAR_FASHION_IDS.map((id) => map.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p)
    );
  }, [products]);

  // Live search results view
  if (searchResults) {
    const { matchingCategories, matchingProducts } = searchResults;
    return (
      <main className="wrap search-results-screen" aria-label="Search results">
        <div className="search-results-head">
          <div>
            <h1 className="page-heading">
              Results for &ldquo;{search.trim()}&rdquo;
            </h1>
            <p className="page-sub">
              {matchingProducts.length === 0
                ? "No products found"
                : `${matchingProducts.length} sample ${matchingProducts.length === 1 ? "product" : "products"} found`}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSearch("")}
          >
            Clear search
          </button>
        </div>

        {matchingCategories.length > 0 && (
          <div className="search-cat-row" aria-label="Matching categories">
            {matchingCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="chip"
                style={{ textDecoration: "none" }}
                onClick={() => setSearch("")}
              >
                {cat.name_en}
              </Link>
            ))}
          </div>
        )}

        {matchingProducts.length === 0 ? (
          <div className="empty-state-card">
            <h2>No products found</h2>
            <p>
              We couldn&apos;t find anything matching &ldquo;{search.trim()}&rdquo;.
              Try searching for dress, sneakers, serum, mug, or a category name.
            </p>
            <button
              type="button"
              className="btn btn-sun"
              onClick={() => setSearch("")}
            >
              Back to homepage
            </button>
          </div>
        ) : (
          <div className="home-product-grid">
            {matchingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    );
  }

  return (
    <main>
      {/* Welcome Banner: ~60% viewport height in deep green #0F3D34 so Categories peek in below */}
      <section className="welcome-banner" aria-label="Welcome to Kesar">
        <div className="wrap welcome-banner-grid">
          <div className="welcome-banner-copy">
            <h1 className="welcome-banner-title">
              <span className="welcome-title-lead">Welcome to</span>{" "}
              <span className="welcome-title-brand">Kesar</span>
            </h1>
            <span className="welcome-title-rule" aria-hidden="true" />
            <p className="welcome-banner-sub">
              Shop fashion, beauty and home goods from Cambodian sellers
            </p>
            <div className="welcome-banner-actions">
              <a
                href="#new-arrivals"
                className="btn btn-sun welcome-cta"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("new-arrivals")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Shop now
              </a>
            </div>
          </div>

          <div className="hero-new-arrivals" aria-label="New arrivals showcase">
            <div className="hero-new-head">
              <span className="hero-new-badge">New Arrivals</span>
              <a
                href="#new-arrivals"
                className="hero-new-link"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("new-arrivals")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                See all {newArrivals.length}
              </a>
            </div>

            <div className="hero-new-grid">
              {newArrivals.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="hero-new-tile"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photo}
                    alt={item.title}
                    className="hero-new-photo"
                  />
                  <span className="hero-new-meta">
                    <span className="hero-new-name">{item.title}</span>
                    <strong className="hero-new-price">${item.base}</strong>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1. Categories: six compact cards in one row (3 per row on phones) */}
      <section
        id="categories"
        className="wrap home-section home-categories-section"
        aria-labelledby="home-categories-heading"
      >
        <div className="home-section-head">
          <h2 id="home-categories-heading" className="home-section-title">
            Categories
          </h2>
          <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
            Sample catalog
          </span>
        </div>

        <div className="compact-cat-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="compact-cat-card"
            >
              <div className="compact-cat-photo-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name_en}
                  className="compact-cat-photo"
                  loading="lazy"
                />
              </div>
              <span className="compact-cat-name">{cat.name_en}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. New arrivals: 8 products, 4 per row (2 on phones) */}
      <section
        id="new-arrivals"
        className="wrap home-section"
        aria-labelledby="new-arrivals-heading"
      >
        <div className="home-section-head">
          <div>
            <h2 id="new-arrivals-heading" className="home-section-title">
              New arrivals
            </h2>
            <p className="home-section-note">Sample products and prices</p>
          </div>
          <Link href="/category/cat_women" className="home-section-link">
            Browse Women
          </Link>
        </div>

        <div className="home-product-grid">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. Popular in Fashion: 4 products, 4 per row (2 on phones) */}
      <section
        id="popular-fashion"
        className="wrap home-section"
        aria-labelledby="popular-fashion-heading"
      >
        <div className="home-section-head">
          <div>
            <h2 id="popular-fashion-heading" className="home-section-title">
              Popular in Fashion
            </h2>
            <p className="home-section-note">
              Curated sample fashion selection
            </p>
          </div>
          <Link href="/category/cat_shoes" className="home-section-link">
            Shoes &amp; Bags
          </Link>
        </div>

        <div className="home-product-grid">
          {popularFashion.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
