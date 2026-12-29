"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";
import { getSearchSuggestions } from "@/lib/search";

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

const CATEGORY_SOFT_BG: Record<string, string> = {
  cat_women: "#EFE6DC",
  cat_men: "#DFEAE4",
  cat_shoes: "#EDE8DF",
  cat_acc: "#E4EBE7",
  cat_beauty: "#F1EAE2",
  cat_home: "#E1ECE6",
};

export function KesarApp() {
  const { categories, products, search, setSearch } = useStore();
  const query = search.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!query) return null;
    const res = getSearchSuggestions(query, categories, products, 6, 25);
    return {
      matchingCategories: res.categories,
      matchingProducts: res.products,
      usedFuzzy: res.usedFuzzy,
    };
  }, [categories, products, query]);

  const newArrivals = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return NEW_ARRIVAL_IDS.map((id) => map.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p)
    );
  }, [products]);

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
              className="btn btn-plum"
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
    <main className="home-white-canvas">
      {/* Curved Cream (#F6EEDC) & Pale Green (#CFE3D8) Hero (~650px tall on desktop) */}
      <section className="curved-hero" aria-label="Welcome to Kesar">
        {/* Smooth wide curve dividing soft cream top and pale green bottom */}
        <svg
          className="curved-hero-wave"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,152 C380,256 960,28 1440,136 L1440,320 L0,320 Z"
            fill="#CFE3D8"
          />
        </svg>

        <div className="wrap curved-hero-inner">
          <div className="curved-hero-copy">
            <h1 className="curved-hero-heading">
              Welcome to Kesar.
              <br />
              Shop local Cambodia.
            </h1>
            <p className="curved-hero-sub">
              Fashion, beauty and home goods from Cambodian sellers.
            </p>
            <div className="curved-hero-cta-wrap">
              <a
                href="#categories"
                className="curved-hero-btn"
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById("categories")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Shop now
              </a>
            </div>
          </div>

          <div className="curved-hero-visual">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/photos/hero-cart-cutout.png"
              alt="Shopping cart filled with boxes and surrounded by shopping bags"
              className="curved-hero-cutout"
            />
          </div>
        </div>
      </section>

      {/* 1. Shop by category: 6 tall rounded cards in 1 row (2 per row on phones) */}
      <section
        id="categories"
        className="wrap home-white-section"
        aria-labelledby="shop-category-heading"
      >
        <div className="home-white-head">
          <h2 id="shop-category-heading" className="home-white-title">
            Shop by category
          </h2>
        </div>

        <div className="tall-cat-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.id}`}
              className="tall-cat-card"
              style={{
                backgroundColor: CATEGORY_SOFT_BG[cat.id] ?? "#E9EFEA",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name_en}
                className="tall-cat-img"
                loading="lazy"
              />
              <div className="tall-cat-scrim" aria-hidden="true" />
              <span className="tall-cat-title">{cat.name_en}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. New arrivals: 8 product cards with photo, name and price */}
      <section
        id="new-arrivals"
        className="wrap home-white-section home-white-section-last"
        aria-labelledby="new-arrivals-heading"
      >
        <div className="home-white-head">
          <div>
            <h2 id="new-arrivals-heading" className="home-white-title">
              New arrivals
            </h2>
            <p className="home-white-sub">
              Sample products and prices — no invented ratings
            </p>
          </div>
          <span className="sample-pill-highlight" title={SAMPLE_DATA_LABEL}>
            Sample catalog
          </span>
        </div>

        <div className="home-product-grid">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
