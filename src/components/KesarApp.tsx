"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { MarketplacePromotion } from "@/components/MarketplacePromotion";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";
import { NEW_ARRIVAL_IDS } from "@/data/demo-products";
import { getSearchSuggestions } from "@/lib/search";

const SHOP_BY_CATEGORY_CARDS = [
  {
    id: "cat_furniture",
    title: "Furniture",
    file: "furniture.jpg",
    href: "/category/cat_furniture",
    fallbackColor: "#E8B89A",
  },
  {
    id: "cat_travel",
    title: "Travel",
    file: "travel.jpg",
    href: "/category/cat_travel",
    fallbackColor: "#6E7A56",
  },
  {
    id: "cat_tech",
    title: "Tech",
    file: "tech.jpg",
    href: "/category/cat_tech",
    fallbackColor: "#B8A7D9",
  },
  {
    id: "cat_sneakers",
    title: "Sneakers",
    file: "sneakers.jpg",
    href: "/category/cat_sneakers",
    fallbackColor: "#3D8B8B",
  },
  {
    id: "cat_handbag",
    title: "Hand Bag",
    file: "handbag.jpg",
    href: "/category/cat_handbag",
    fallbackColor: "#C9B199",
  },
  {
    id: "cat_books",
    title: "Books",
    file: "books.jpg",
    href: "/category/cat_books",
    fallbackColor: "#1E5B63",
  },
] as const;

const MARKETPLACE_PROMOTION = {
  eyebrow: "Discover KASAR",
  title: "Find your next everyday favorite.",
  description: "Browse the sample marketplace across home, travel, tech, style, and books.",
  actionLabel: "Browse categories",
  href: "/#categories",
};

export function KesarApp({
  availableCategoryImages = [],
}: {
  availableCategoryImages?: string[];
}) {
  const availableImageSet = useMemo(
    () => new Set(availableCategoryImages),
    [availableCategoryImages]
  );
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
    const featuredArrivals = NEW_ARRIVAL_IDS.map((id) => map.get(id)).filter(
      (p): p is NonNullable<typeof p> => Boolean(p)
    );
    const included = new Set(featuredArrivals.map((product) => product.id));
    return [...featuredArrivals, ...products.filter((product) => product.isNew && !included.has(product.id))].slice(0, 12);
  }, [products]);

  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const syncRailArrows = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scrollRail = useCallback((direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(260, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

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
              Try searching for armchair, suitcase, headphones, sneakers,
              handbag, or books.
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
      <section className="curved-hero" aria-label="Welcome to KASAR">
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
              Welcome to KASAR.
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

      {/* 1. Shop by Category: 6 equal editorial cards aligned to the main site grid */}
      <section
        id="categories"
        className="sbc-section"
        aria-labelledby="shop-category-heading"
      >
        <div className="wrap sbc-inner">
          <div className="sbc-head">
            <div>
              <h2 id="shop-category-heading" className="sbc-heading">
                Shop by Category
              </h2>
              <p className="sbc-sub">
                Curated departments across home, travel, tech, and everyday style
              </p>
            </div>
          </div>

          <div className="sbc-grid">
            {SHOP_BY_CATEGORY_CARDS.map((card) => {
              const hasImage = availableImageSet.has(card.file);
              const itemCount = products.filter(
                (p) => p.category_id === card.id
              ).length;
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="sbc-card"
                  style={{ backgroundColor: card.fallbackColor }}
                >
                  {hasImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={`/images/${card.file}`}
                      alt={card.title}
                      className="sbc-card-img"
                      loading="lazy"
                    />
                  ) : (
                    <span
                      className="sbc-card-placeholder"
                      style={{ backgroundColor: card.fallbackColor }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="sbc-card-scrim" aria-hidden="true" />
                  <span className="sbc-card-title">{card.title}</span>
                  <span className="sbc-card-cta" aria-hidden="true">
                    {itemCount} items
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. New arrivals: smooth single-row horizontal scroll rail */}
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
          <div className="rail-head-right">
            <span className="sample-pill-highlight" title={SAMPLE_DATA_LABEL}>
              Sample catalog
            </span>
            <div className="rail-nav-controls" aria-label="Scroll new arrivals">
              <button
                type="button"
                className="rail-nav-btn"
                onClick={() => scrollRail(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll new arrivals left"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                className="rail-nav-btn"
                onClick={() => scrollRail(1)}
                disabled={!canScrollRight}
                aria-label="Scroll new arrivals right"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div
          ref={railRef}
          className="new-arrivals-rail"
          onScroll={syncRailArrows}
          tabIndex={0}
          aria-label="New arrivals product carousel"
        >
          {newArrivals.length ? newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          )) : <div className="empty-state-card" role="status"><h3>No products are available yet</h3><p>Check back when a seller publishes a listing.</p></div>}
        </div>
      </section>

      <MarketplacePromotion content={MARKETPLACE_PROMOTION} />
    </main>
  );
}
