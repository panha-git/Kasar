"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

type CategorySort = "newest" | "price-asc" | "price-desc";

interface PriceBucket {
  id: string;
  label: string;
  min: number;
  max: number;
}

const PRICE_BUCKETS: PriceBucket[] = [
  { id: "under-40", label: "Under $40", min: 0, max: 39.99 },
  { id: "40-80", label: "$40 – $80", min: 40, max: 80 },
  { id: "80-150", label: "$80 – $150", min: 80, max: 150 },
  { id: "over-150", label: "Over $150", min: 150.01, max: Infinity },
];

export function CategoryPageView() {
  const params = useParams<{ id: string }>();
  const { categories, products, stores } = useStore();

  const [sortBy, setSortBy] = useState<CategorySort>("newest");
  const [selectedPriceId, setSelectedPriceId] = useState<string | null>(null);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const categoryId = typeof params?.id === "string" ? params.id : "";
  const category = categories.find((c) => c.id === categoryId) ?? null;

  const storeMap = useMemo(
    () => new Map(stores.map((s) => [s.id, s])),
    [stores]
  );

  const baseCategoryProducts = useMemo(
    () => (category ? products.filter((p) => p.category_id === category.id) : []),
    [category, products]
  );

  // Derive available colour & size options strictly from this category's items
  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of baseCategoryProducts) {
      for (const [name, hex] of p.colors) {
        if (!map.has(name)) map.set(name, hex);
      }
    }
    return Array.from(map.entries());
  }, [baseCategoryProducts]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of baseCategoryProducts) {
      for (const [label] of p.sizes) set.add(label);
    }
    return Array.from(set);
  }, [baseCategoryProducts]);

  const filteredProducts = useMemo(() => {
    const bucket = PRICE_BUCKETS.find((b) => b.id === selectedPriceId) ?? null;
    const list = baseCategoryProducts.filter((p) => {
      if (bucket && (p.base < bucket.min || p.base > bucket.max)) return false;
      if (
        selectedColors.length > 0 &&
        !p.colors.some(([name]) => selectedColors.includes(name))
      ) {
        return false;
      }
      if (
        selectedSizes.length > 0 &&
        !p.sizes.some(([label]) => selectedSizes.includes(label))
      ) {
        return false;
      }
      if (verifiedOnly && !storeMap.get(p.store_id)?.verified) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.base - b.base);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.base - a.base);
    }
    // Newest first
    return [...list].sort(
      (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
    );
  }, [
    baseCategoryProducts,
    selectedPriceId,
    selectedColors,
    selectedSizes,
    verifiedOnly,
    sortBy,
    storeMap,
  ]);

  const toggleColor = (name: string) => {
    setSelectedColors((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const toggleSize = (label: string) => {
    setSelectedSizes((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const clearAllFilters = () => {
    setSelectedPriceId(null);
    setSelectedColors([]);
    setSelectedSizes([]);
    setVerifiedOnly(false);
  };

  const activeTags: { key: string; label: string; onRemove: () => void }[] = [];
  if (selectedPriceId) {
    const b = PRICE_BUCKETS.find((x) => x.id === selectedPriceId);
    if (b) {
      activeTags.push({
        key: `price_${b.id}`,
        label: b.label,
        onRemove: () => setSelectedPriceId(null),
      });
    }
  }
  for (const c of selectedColors) {
    activeTags.push({
      key: `color_${c}`,
      label: c,
      onRemove: () => toggleColor(c),
    });
  }
  for (const s of selectedSizes) {
    activeTags.push({
      key: `size_${s}`,
      label: `Size ${s}`,
      onRemove: () => toggleSize(s),
    });
  }
  if (verifiedOnly) {
    activeTags.push({
      key: "verified",
      label: "Verified seller",
      onRemove: () => setVerifiedOnly(false),
    });
  }

  const renderFilterFields = () => (
    <div className="cat-filter-fields">
      {/* Price range */}
      <div className="cat-filter-group">
        <div className="cat-filter-label">Price</div>
        <div className="cat-filter-chips">
          {PRICE_BUCKETS.map((b) => (
            <button
              key={b.id}
              type="button"
              className="cat-filter-chip"
              aria-pressed={selectedPriceId === b.id}
              onClick={() =>
                setSelectedPriceId((prev) => (prev === b.id ? null : b.id))
              }
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Colour */}
      {availableColors.length > 0 && (
        <div className="cat-filter-group">
          <div className="cat-filter-label">Colour</div>
          <div className="cat-filter-chips">
            {availableColors.map(([name, hex]) => (
              <button
                key={name}
                type="button"
                className="cat-filter-chip"
                aria-pressed={selectedColors.includes(name)}
                onClick={() => toggleColor(name)}
              >
                <span
                  className="cat-color-dot"
                  style={{ backgroundColor: hex }}
                />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size */}
      {availableSizes.length > 0 && (
        <div className="cat-filter-group">
          <div className="cat-filter-label">Size</div>
          <div className="cat-filter-chips">
            {availableSizes.map((label) => (
              <button
                key={label}
                type="button"
                className="cat-filter-chip"
                aria-pressed={selectedSizes.includes(label)}
                onClick={() => toggleSize(label)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verified seller toggle */}
      <div className="cat-filter-group">
        <label className="cat-verified-toggle">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          <span>Verified seller only</span>
          <span className="cmp-muted-note">(sample flag)</span>
        </label>
      </div>
    </div>
  );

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
          <p className="page-sub" aria-live="polite">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "result" : "results"}
            {activeTags.length > 0 ? ` of ${baseCategoryProducts.length}` : ""}
          </p>
        </div>

        <div className="cat-head-controls">
          {/* Mobile filter button (opens bottom panel) */}
          <button
            type="button"
            className="btn btn-outline btn-sm cat-mobile-filter-btn"
            onClick={() => setMobileSheetOpen(true)}
          >
            <UiIcon name="sliders" size={15} />
            <span>Filters</span>
            {activeTags.length > 0 && (
              <span className="topbar-pill-count">{activeTags.length}</span>
            )}
          </button>

          <div className="toolbar-group">
            <label htmlFor="cat-sort" className="cat-sort-label">
              Sort
            </label>
            <select
              id="cat-sort"
              className="select-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as CategorySort)}
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category switcher */}
      <nav className="category-switch-bar" aria-label="Switch category">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.id}`}
            className="chip"
            aria-current={cat.id === category.id ? "page" : undefined}
            aria-pressed={cat.id === category.id}
            style={{ textDecoration: "none" }}
            onClick={clearAllFilters}
          >
            {cat.name_en}
          </Link>
        ))}
      </nav>

      {/* Desktop inline filter bar */}
      <section className="cat-desktop-filters" aria-label="Filter products">
        {renderFilterFields()}
      </section>

      {/* Removable active filter tags + Clear all */}
      {activeTags.length > 0 && (
        <div className="cat-active-tags-row" aria-label="Active filters">
          {activeTags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              className="cat-active-tag"
              onClick={tag.onRemove}
              aria-label={`Remove filter ${tag.label}`}
            >
              <span>{tag.label}</span>
              <UiIcon name="close" size={12} />
            </button>
          ))}
          <button
            type="button"
            className="cat-clear-all-btn"
            onClick={clearAllFilters}
          >
            Clear all
          </button>
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div className="empty-state-card">
          <h2>No products match your filters</h2>
          <p>Try removing a filter or clearing all filters to see everything in {category.name_en}.</p>
          <button
            type="button"
            className="btn btn-plum"
            onClick={clearAllFilters}
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <section
          className="home-product-grid"
          aria-label={`${category.name_en} products`}
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}

      {/* Mobile bottom panel filter sheet */}
      <ModalDialog
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        labelledBy="mobile-filters-title"
        variant="drawer"
      >
        <div className="cat-sheet-shell">
          <div className="cat-sheet-head">
            <div>
              <h2 id="mobile-filters-title" className="cat-sheet-title">
                Filter {category.name_en}
              </h2>
              <p className="cat-sheet-sub">
                {filteredProducts.length} matching items
              </p>
            </div>
            <button
              type="button"
              className="icon-close-btn"
              aria-label="Close filters"
              onClick={() => setMobileSheetOpen(false)}
            >
              <UiIcon name="close" size={18} />
            </button>
          </div>

          <div className="cat-sheet-body">{renderFilterFields()}</div>

          <div className="cat-sheet-foot">
            <button
              type="button"
              className="btn btn-outline"
              onClick={clearAllFilters}
            >
              Clear all
            </button>
            <button
              type="button"
              className="btn btn-plum"
              style={{ flex: 1 }}
              onClick={() => setMobileSheetOpen(false)}
            >
              Show {filteredProducts.length} results
            </button>
          </div>
        </div>
      </ModalDialog>
    </main>
  );
}
