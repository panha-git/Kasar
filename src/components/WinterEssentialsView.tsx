"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { ProductVariantGallery } from "@/components/ProductVariantGallery";
import { UiIcon } from "@/components/Icons";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";
import type { Product } from "@/types/store";
import styles from "./WinterEssentialsView.module.css";

type WinterGroup =
  | "all"
  | "womens"
  | "mens"
  | "kids"
  | "boots"
  | "accessories"
  | "cashmere";

type TrendingTabId =
  | "womens-puffers"
  | "mens-puffers"
  | "womens-faux-fur"
  | "womens-boots"
  | "mens-boots"
  | "kids-puffers";

type WinterSort = "featured" | "price-asc" | "price-desc";

const SUB_CATEGORIES: {
  id: Exclude<WinterGroup, "all">;
  label: string;
  image: string;
}[] = [
  { id: "womens", label: "Women's", image: "/images/winter-cat-womens.jpg" },
  { id: "mens", label: "Men's", image: "/images/winter-cat-mens.jpg" },
  { id: "kids", label: "Kids", image: "/images/winter-cat-kids.jpg" },
  { id: "boots", label: "Boots", image: "/images/winter-cat-boots.jpg" },
  {
    id: "accessories",
    label: "Accessories",
    image: "/images/winter-cat-accessories.jpg",
  },
  { id: "cashmere", label: "Cashmere", image: "/images/winter-cat-cashmere.jpg" },
];

const TRENDING_TABS: {
  id: TrendingTabId;
  label: string;
  productIds: string[];
  editorialTitle: string;
  editorialSub: string;
  editorialHref: string;
}[] = [
  {
    id: "womens-puffers",
    label: "Women's Puffers",
    productIds: [
      "p_wint_blackfur",
      "p_wint_olive",
      "p_wint_cropped",
      "p_wint_forest",
      "p_wint_white_puffer",
      "p_wint_long_cream",
    ],
    editorialTitle: "The Winter Puffer Edit",
    editorialSub: "Women's Outerwear",
    editorialHref: "/product/p_wint_long_cream",
  },
  {
    id: "mens-puffers",
    label: "Men's Puffers",
    productIds: [
      "p_wint_mens_puffer",
      "p_wint_grey_puffer",
      "p_wint_cashmere_knit",
      "p_wint_cropped",
    ],
    editorialTitle: "Cold-Weather Layers",
    editorialSub: "Men's Outerwear",
    editorialHref: "/product/p_wint_mens_puffer",
  },
  {
    id: "womens-faux-fur",
    label: "Women's Faux Fur",
    productIds: [
      "p_wint_blackfur",
      "p_wint_white_belted",
      "p_wint_burgundy_fur",
      "p_wint_fairisle",
    ],
    editorialTitle: "Plush Collar Silhouettes",
    editorialSub: "Faux Fur & Wool",
    editorialHref: "/product/p_wint_burgundy_fur",
  },
  {
    id: "womens-boots",
    label: "Women's Boots",
    productIds: [
      "p_wint_shearling_boots",
      "p_wint_long_cream",
      "p_wint_blackfur",
      "p_wint_forest",
    ],
    editorialTitle: "Warm Suede & Shearling",
    editorialSub: "Winter Footwear",
    editorialHref: "/product/p_wint_shearling_boots",
  },
  {
    id: "mens-boots",
    label: "Men's Boots",
    productIds: [
      "p_wint_shearling_boots",
      "p_wint_mens_puffer",
      "p_wint_grey_puffer",
      "p_wint_pom_beanies",
    ],
    editorialTitle: "All-Weather Cold Gear",
    editorialSub: "Winter Utility",
    editorialHref: "/product/p_wint_shearling_boots",
  },
  {
    id: "kids-puffers",
    label: "Kids Puffers",
    productIds: [
      "p_wint_kids_puffer",
      "p_wint_pom_beanies",
      "p_wint_white_puffer",
      "p_wint_olive",
    ],
    editorialTitle: "Cozy Layers for Kids",
    editorialSub: "Kids Winter",
    editorialHref: "/product/p_wint_kids_puffer",
  },
];

function TrendingWinterCard({
  product,
  sellerName,
}: {
  product: Product;
  sellerName: string;
}) {
  const {
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    isCompared,
    openQuickView,
  } = useStore();
  const [activeColorIdx, setActiveColorIdx] = useState(0);
  const saved = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const productHref =
    activeColorIdx > 0
      ? `/product/${product.id}?color=${activeColorIdx}`
      : `/product/${product.id}`;
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.base
      ? Math.round(
          ((product.compareAtPrice - product.base) / product.compareAtPrice) *
            100
        )
      : null;

  return (
    <article className={`interactive-card ${styles.trendingCard}`}>
      <div className={styles.trendingMediaStage}>
        <Link
          href={productHref}
          className="minimal-card-media-link"
          aria-label={`${product.title}, $${product.base} (sample price)`}
        >
          <ProductVariantGallery
            product={product}
            colorIndex={activeColorIdx}
            compact
            imgClassName={styles.trendingPhoto}
          />
        </Link>

        <button
          type="button"
          className="card-wish"
          aria-pressed={saved}
          aria-label={
            saved
              ? `Remove ${product.title} from Liked`
              : `Save ${product.title} to Liked`
          }
          onClick={() => toggleWishlist(product.id)}
        >
          <UiIcon name="heart" size={16} filled={saved} />
        </button>

        <div className="card-action-bar">
          <button
            type="button"
            className="card-action-pill"
            aria-pressed={compared}
            onClick={() => toggleCompare(product.id)}
          >
            {compared ? "Comparing" : "Compare"}
          </button>
          <button
            type="button"
            className="card-action-pill is-primary"
            onClick={() => openQuickView(product.id, activeColorIdx)}
          >
            Quick view
          </button>
        </div>
      </div>

      <div className={styles.trendingCardInfo}>
        <span className={styles.trendingSeller}>{sellerName}</span>
        <Link
          href={productHref}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <h3 className={styles.trendingTitle}>{product.title}</h3>
        </Link>
        <div className="card-price-swatches">
          <div className={styles.trendingPriceRow}>
            <span
              className={
                discountPct
                  ? styles.trendingSalePrice
                  : styles.trendingRegularPrice
              }
            >
              ${product.base}
            </span>
            {product.compareAtPrice && (
              <span className={styles.trendingComparePrice}>
                ${product.compareAtPrice}
              </span>
            )}
            {discountPct && (
              <span className={styles.trendingDiscountTag}>
                ({discountPct}% off)
              </span>
            )}
          </div>

          {product.variants.length > 1 && (
            <div
              className="card-swatches-row"
              role="group"
              aria-label={`Choose colour for ${product.title}`}
            >
              {product.variants.slice(0, 4).map((v, idx) => (
                <button
                  key={v.colourName}
                  type="button"
                  className={`card-swatch-btn ${v.images.length === 0 ? "is-photo-soon" : ""}`}
                  aria-pressed={idx === activeColorIdx}
                  aria-label={
                    v.images.length === 0
                      ? `${v.colourName} (photo coming soon)`
                      : `View ${v.colourName}`
                  }
                  title={
                    v.images.length === 0
                      ? `${v.colourName} — Photo coming soon`
                      : v.colourName
                  }
                  onClick={() => setActiveColorIdx(idx)}
                >
                  <span
                    className="card-swatch-dot"
                    style={{ backgroundColor: v.swatchHex }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function WinterEssentialsView() {
  const { products, stores } = useStore();
  const [activeGroup, setActiveGroup] = useState<WinterGroup>("all");
  const [activeTab, setActiveTab] = useState<TrendingTabId>("womens-puffers");
  const [sortBy, setSortBy] = useState<WinterSort>("featured");

  const railRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const storeMap = useMemo(
    () => new Map(stores.map((s) => [s.id, s.name])),
    [stores]
  );

  const winterProducts = useMemo(
    () => products.filter((p) => p.category_id === "cat_winter"),
    [products]
  );

  const productById = useMemo(
    () => new Map(winterProducts.map((p) => [p.id, p])),
    [winterProducts]
  );

  const currentTabConfig =
    TRENDING_TABS.find((t) => t.id === activeTab) ?? TRENDING_TABS[0];

  const trendingProducts = useMemo(
    () =>
      currentTabConfig.productIds
        .map((id) => productById.get(id))
        .filter((p): p is Product => Boolean(p)),
    [currentTabConfig, productById]
  );

  const filteredAllWinter = useMemo(() => {
    const base =
      activeGroup === "all"
        ? winterProducts
        : winterProducts.filter((p) => p.winterGroup === activeGroup);

    if (sortBy === "price-asc") {
      return [...base].sort((a, b) => a.base - b.base);
    }
    if (sortBy === "price-desc") {
      return [...base].sort((a, b) => b.base - a.base);
    }
    return [...base].sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    );
  }, [winterProducts, activeGroup, sortBy]);

  const syncRail = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 6);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 6);
  }, []);

  const scrollTrending = useCallback((dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.max(240, Math.round(el.clientWidth * 0.75)),
      behavior: "smooth",
    });
  }, []);

  const handleSelectTile = (group: Exclude<WinterGroup, "all">) => {
    setActiveGroup((prev) => (prev === group ? "all" : group));
    document
      .getElementById("all-winter")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className={styles.page}>
      <div className="wrap">
        {/* Breadcrumb + Sample Catalog Notice */}
        <div className={styles.topRow}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/" className={styles.breadcrumbLink}>
              <UiIcon name="arrow-left" size={14} />
              <span>Home</span>
            </Link>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <Link href="/#categories" className={styles.breadcrumbLink}>
              Seasonal Living
            </Link>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              /
            </span>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              Winter Essentials
            </span>
          </nav>

          <span className="sample-pill-highlight" title={SAMPLE_DATA_LABEL}>
            Sample catalog
          </span>
        </div>

        {/* Heading Row */}
        <div className={styles.titleRow}>
          <h1 className={styles.pageTitle}>Winter Essentials</h1>
          <span className={styles.countNote}>
            ({winterProducts.length} sample items)
          </span>
          <button
            type="button"
            className={styles.viewAllLink}
            onClick={() => {
              setActiveGroup("all");
              document
                .getElementById("all-winter")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span>View all</span>
            <span aria-hidden="true">&darr;</span>
          </button>
        </div>

        {/* 6 Visual Sub-Category Tiles */}
        <section
          className={styles.subCatGrid}
          aria-label="Browse Winter Essentials by department"
        >
          {SUB_CATEGORIES.map((tile) => (
            <button
              key={tile.id}
              type="button"
              className={styles.subCatTile}
              aria-pressed={activeGroup === tile.id}
              onClick={() => handleSelectTile(tile.id)}
            >
              <span className={styles.subCatPhotoBox}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.label}
                  className={styles.subCatPhoto}
                />
              </span>
              <span className={styles.subCatLabel}>{tile.label}</span>
            </button>
          ))}
        </section>

        {/* What's Trending Now */}
        <section
          className={styles.trendingSection}
          aria-labelledby="winter-trending-heading"
        >
          <h2 id="winter-trending-heading" className={styles.sectionHeading}>
            What&apos;s trending now
          </h2>

          <div
            className={styles.tabsBar}
            role="tablist"
            aria-label="Trending winter categories"
          >
            {TRENDING_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                className={styles.tabBtn}
                aria-selected={activeTab === tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (railRef.current) {
                    railRef.current.scrollTo({ left: 0, behavior: "smooth" });
                    setCanLeft(false);
                    setCanRight(true);
                  }
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.showcaseRow}>
            {/* Left Editorial Feature Card */}
            <Link
              href={currentTabConfig.editorialHref}
              className={styles.editorialCard}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/winter-editorial.jpg"
                alt="Woman in long cream down puffer coat on winter coast"
                className={styles.editorialImg}
              />
              <span className={styles.editorialScrim} aria-hidden="true" />
              <div className={styles.editorialCaption}>
                <div className={styles.editorialEyebrow}>
                  {currentTabConfig.editorialSub}
                </div>
                <div className={styles.editorialTitle}>
                  {currentTabConfig.editorialTitle}
                </div>
              </div>
            </Link>

            {/* Right 4-Column Interactive Product Rail */}
            <div className={styles.trendingRailWrap}>
              {canLeft && (
                <button
                  type="button"
                  className={`${styles.railEdgeArrow} ${styles.railEdgeLeft}`}
                  onClick={() => scrollTrending(-1)}
                  aria-label="Scroll trending items left"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              )}

              <div
                ref={railRef}
                className={styles.trendingRail}
                onScroll={syncRail}
              >
                {trendingProducts.map((product) => (
                  <TrendingWinterCard
                    key={product.id}
                    product={product}
                    sellerName={
                      storeMap.get(product.store_id) ?? "Kesar Studio"
                    }
                  />
                ))}
              </div>

              {canRight && trendingProducts.length > 4 && (
                <button
                  type="button"
                  className={`${styles.railEdgeArrow} ${styles.railEdgeRight}`}
                  onClick={() => scrollTrending(1)}
                  aria-label="Scroll trending items right"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Full Winter Essentials Product Listing */}
        <section
          id="all-winter"
          className={styles.allWinterSection}
          aria-labelledby="all-winter-heading"
        >
          <div className={styles.allWinterHead}>
            <div>
              <h2 id="all-winter-heading" className={styles.sectionHeading} style={{ marginBottom: 0 }}>
                {activeGroup === "all"
                  ? "All Winter Essentials"
                  : `Winter Essentials · ${
                      SUB_CATEGORIES.find((c) => c.id === activeGroup)?.label ??
                      ""
                    }`}
              </h2>
              <p className={styles.allWinterSub}>
                Showing {filteredAllWinter.length}{" "}
                {filteredAllWinter.length === 1 ? "item" : "items"} — click any
                product for colour, size, and delivery details
              </p>
            </div>

            <div className="toolbar-group">
              <label htmlFor="winter-sort" className="cat-sort-label">
                Sort
              </label>
              <select
                id="winter-sort"
                className="select-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as WinterSort)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div
            className={styles.filterPillsBar}
            role="group"
            aria-label="Filter Winter Essentials"
          >
            <button
              type="button"
              className="chip"
              aria-pressed={activeGroup === "all"}
              onClick={() => setActiveGroup("all")}
            >
              <span>All</span>
              <span className="cat-chip-count">{winterProducts.length}</span>
            </button>
            {SUB_CATEGORIES.map((tile) => {
              const count = winterProducts.filter(
                (p) => p.winterGroup === tile.id
              ).length;
              return (
                <button
                  key={tile.id}
                  type="button"
                  className="chip"
                  aria-pressed={activeGroup === tile.id}
                  onClick={() => setActiveGroup(tile.id)}
                >
                  <span>{tile.label}</span>
                  <span className="cat-chip-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="home-product-grid">
            {filteredAllWinter.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
