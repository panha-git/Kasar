"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import {
  buildVariantSku,
  getVariantPrice,
  getVariantStock,
  SAMPLE_DATA_LABEL,
} from "@/data/catalog";
import { UiIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import {
  getProductColorVariant,
  ProductVariantGallery,
} from "@/components/ProductVariantGallery";
import type { GalleryAngle, Product } from "@/types/store";

function ProductDetailContent({
  product,
  initialColorIdx,
}: {
  product: Product;
  initialColorIdx: number;
}) {
  const {
    products,
    stores,
    categories,
    addToCart,
    buyNow,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    isCompared,
    recordProductView,
    pushToast,
  } = useStore();

  const defaultSizeIdx = Math.max(
    0,
    product.sizes.findIndex((s) => s[1] === 0)
  );
  const safeInitColor = Math.min(
    Math.max(0, initialColorIdx),
    Math.max(0, product.colors.length - 1)
  );

  const [sizeIdx, setSizeIdx] = useState(defaultSizeIdx);
  const [colorIdx, setColorIdx] = useState(safeInitColor);
  const [angle, setAngle] = useState<GalleryAngle>("front");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    recordProductView(product.id);
  }, [product.id, recordProductView]);

  const store = stores.find((s) => s.id === product.store_id);
  const category = categories.find((c) => c.id === product.category_id);
  const activeVariant = getProductColorVariant(product, colorIdx);
  const activeSizeLabel = product.sizes[sizeIdx]?.[0] ?? "Standard";
  const unitPrice = getVariantPrice(product, sizeIdx);
  const variantStock = getVariantStock(product, sizeIdx, colorIdx);
  const clampedQty = variantStock > 0 ? Math.min(qty, variantStock) : 1;
  const lineTotal = unitPrice * clampedQty;
  const sku = buildVariantSku(product, sizeIdx, colorIdx);
  const saved = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const qualifiesFreeDelivery = lineTotal >= product.freeDeliveryOver;
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > unitPrice
      ? Math.round(
          ((product.compareAtPrice - unitPrice) / product.compareAtPrice) * 100
        )
      : null;

  const categoryHref =
    product.category_id === "cat_winter"
      ? "/winter-essentials"
      : category
        ? `/category/${category.id}`
        : "/#categories";
  const categoryLabel =
    product.category_id === "cat_winter"
      ? "Winter Essentials"
      : category
        ? category.name_en
        : "Categories";

  const relatedInCategory = useMemo(
    () =>
      products
        .filter((p) => p.category_id === product.category_id && p.id !== product.id)
        .slice(0, 4),
    [products, product.category_id, product.id]
  );

  const handleSelectColor = (idx: number) => {
    setColorIdx(idx);
    setAngle("front");
    const nextStock = getVariantStock(product, sizeIdx, idx);
    if (nextStock > 0) {
      setQty((q) => Math.min(q, nextStock));
    }
  };

  const handleSelectSize = (idx: number) => {
    setSizeIdx(idx);
    const nextStock = getVariantStock(product, idx, colorIdx);
    if (nextStock > 0) {
      setQty((q) => Math.min(q, nextStock));
    }
  };

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}/product/${product.id}?color=${colorIdx}`;
      await navigator.clipboard.writeText(url);
      pushToast(
        `Copied link for ${product.title} (${activeVariant.colourName})`,
        "info"
      );
    } catch {
      pushToast("Share link ready in your address bar", "info");
    }
  };

  return (
    <main className="wrap product-page-wrap">
      <div className="pdp-topbar">
        <nav aria-label="Breadcrumb" className="pdp-breadcrumb">
          <Link href={categoryHref} className="pdp-back-link">
            <UiIcon name="arrow-left" size={16} />
            <span>{categoryLabel}</span>
          </Link>
        </nav>

        <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
          Sample product &amp; price
        </span>
      </div>

      <div className="pdp-grid">
        {/* Left: Shared Per-Variant Photo Gallery (no CSS colour faking) */}
        <ProductVariantGallery
          product={product}
          colorIndex={colorIdx}
          sizeLabel={activeSizeLabel}
          sku={sku}
          angle={angle}
          onSelectAngle={setAngle}
          showThumbnails
          showCaption
          loading="eager"
        />

        {/* Right: Info, Live Variants, Quantity, Seller, Delivery/Returns, Actions, Closed Details */}
        <section className="pdp-info" aria-label="Product options and purchase">
          <div className="pdp-header-block">
            <h1 className="pdp-title">{product.title}</h1>
            <div className="pdp-price-row">
              <span className="pdp-price">${unitPrice}</span>
              {product.compareAtPrice && product.compareAtPrice > unitPrice && (
                <span className="pdp-compare-price">
                  ${product.compareAtPrice}
                </span>
              )}
              {discountPct && (
                <span className="pdp-discount-badge">Save {discountPct}%</span>
              )}
              <span
                className={`pill-badge ${
                  variantStock === 0
                    ? "pill-err"
                    : variantStock <= 4
                      ? "pill-warn"
                      : "pill-ok"
                }`}
                aria-live="polite"
              >
                {variantStock === 0
                  ? "Out of stock"
                  : variantStock <= 4
                    ? `Low stock · ${variantStock} left`
                    : `In stock · ${variantStock} available`}
              </span>
            </div>
          </div>

          {/* Seller card */}
          {store && (
            <div className="pdp-seller-card">
              <div className="pdp-seller-main">
                <Link href={categoryHref} className="pdp-seller-name">
                  {store.name} · {store.city}
                </Link>
                <div className="pdp-seller-meta">
                  {store.verified ? (
                    <span className="verified-pill verified-pill-inline">
                      <UiIcon name="verified" size={12} />
                      <span>Verified seller</span>
                    </span>
                  ) : (
                    <span className="pill-badge pill-soft">Independent seller</span>
                  )}

                  {store.rating !== null && store.ratingCount !== null ? (
                    <span className="pdp-seller-rating">
                      ★ <strong>{store.rating.toFixed(1)}</strong> (
                      {store.ratingCount})
                    </span>
                  ) : (
                    <span className="pdp-seller-rating">No ratings yet</span>
                  )}
                </div>
              </div>
              <Link
                href={categoryHref}
                className="btn btn-outline btn-sm"
                style={{ textDecoration: "none" }}
              >
                More in {categoryLabel}
              </Link>
            </div>
          )}

          {/* Colour variants (replaces gallery with that colour's real images[] or Photo coming soon) */}
          <div className="pdp-variant-group">
            <div className="pdp-variant-label">
              Colour: <strong>{activeVariant.colourName}</strong>
              {activeVariant.images.length === 0 && (
                <span className="chip-photo-soon-note"> · Photo coming soon</span>
              )}
            </div>
            <div
              className="pdp-variant-options"
              role="group"
              aria-label="Choose colour"
            >
              {product.variants.map((v, idx) => {
                const selected = idx === colorIdx;
                const stockForColor = getVariantStock(product, sizeIdx, idx);
                const missingPhoto = v.images.length === 0;
                return (
                  <button
                    key={v.colourName}
                    type="button"
                    className={`chip ${missingPhoto ? "chip-no-photo" : ""}`}
                    aria-pressed={selected}
                    onClick={() => handleSelectColor(idx)}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: v.swatchHex,
                        border: "1px solid rgba(0,0,0,0.22)",
                        flexShrink: 0,
                      }}
                      aria-hidden="true"
                    />
                    <span>{v.colourName}</span>
                    {missingPhoto && (
                      <span className="chip-photo-soon">Photo soon</span>
                    )}
                    {stockForColor === 0 && (
                      <span style={{ fontSize: "0.72rem", opacity: 0.72 }}>
                        (0)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size / Capacity variants */}
          <div className="pdp-variant-group">
            <div className="pdp-variant-label">
              {product.sizeLabel}: <strong>{activeSizeLabel}</strong>
            </div>
            <div
              className="pdp-variant-options"
              role="group"
              aria-label={`Choose ${product.sizeLabel.toLowerCase()}`}
            >
              {product.sizes.map(([label, delta], idx) => {
                const selected = idx === sizeIdx;
                const stockForSize = getVariantStock(product, idx, colorIdx);
                return (
                  <button
                    key={label}
                    type="button"
                    className="chip"
                    aria-pressed={selected}
                    onClick={() => handleSelectSize(idx)}
                  >
                    <span>{label}</span>
                    {delta !== 0 && (
                      <span style={{ opacity: 0.85, fontSize: "0.75rem" }}>
                        {delta > 0 ? `+$${delta}` : `-$${Math.abs(delta)}`}
                      </span>
                    )}
                    {stockForSize === 0 && (
                      <span style={{ fontSize: "0.72rem", opacity: 0.72 }}>
                        · Out
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity stepper + SKU */}
          <div className="pdp-qty-row">
            <div className="pdp-qty-group">
              <span className="pdp-variant-label">Quantity</span>
              <div className="pdp-qty-stepper" aria-label="Choose quantity">
                <button
                  type="button"
                  className="pdp-qty-btn"
                  aria-label="Decrease quantity"
                  disabled={clampedQty <= 1 || variantStock <= 0}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <UiIcon name="minus" size={14} />
                </button>
                <span className="pdp-qty-val" aria-live="polite">
                  {variantStock > 0 ? clampedQty : 0}
                </span>
                <button
                  type="button"
                  className="pdp-qty-btn"
                  aria-label="Increase quantity"
                  disabled={clampedQty >= variantStock || variantStock <= 0}
                  onClick={() => setQty((q) => Math.min(variantStock, q + 1))}
                >
                  <UiIcon name="plus" size={14} />
                </button>
              </div>
            </div>
            <span className="pdp-sku-pill">SKU {sku}</span>
          </div>

          {/* Delivery fee & Return policy BEFORE ordering */}
          <div className="pdp-policy-box" aria-label="Delivery and returns">
            <div className="pdp-policy-row">
              <span className="pdp-policy-ico" aria-hidden="true">
                <UiIcon name="truck" size={17} />
              </span>
              <div>
                <div className="pdp-policy-title">
                  {qualifiesFreeDelivery
                    ? "Free standard delivery"
                    : `$${product.deliveryFee} standard delivery (Free over $${product.freeDeliveryOver})`}
                </div>
                <div className="pdp-policy-sub">{product.deliveryEstimate}</div>
              </div>
            </div>

            <div className="pdp-policy-row">
              <span className="pdp-policy-ico" aria-hidden="true">
                <UiIcon name="return" size={17} />
              </span>
              <div>
                <div className="pdp-policy-title">Return policy</div>
                <div className="pdp-policy-sub">{product.returnPolicy}</div>
              </div>
            </div>
          </div>

          {/* Primary Actions: Add to cart, Buy now, Like */}
          <div className="pdp-actions">
            <button
              type="button"
              className="btn btn-plum pdp-add-btn"
              disabled={variantStock <= 0}
              onClick={() => addToCart(product.id, sizeIdx, colorIdx, clampedQty)}
            >
              <UiIcon name="bag" size={18} />
              <span>
                {variantStock > 0
                  ? `Add to cart · $${lineTotal}`
                  : "Out of stock"}
              </span>
            </button>

            <button
              type="button"
              className={`btn pdp-heart-btn ${saved ? "btn-soft" : "btn-outline"}`}
              aria-pressed={saved}
              aria-label={
                saved
                  ? `Remove ${product.title} from Liked`
                  : `Save ${product.title} to Liked`
              }
              onClick={() => toggleWishlist(product.id)}
            >
              <UiIcon name="heart" size={18} filled={saved} />
              <span>{saved ? "Saved" : "Like"}</span>
            </button>
          </div>

          <div className="pdp-secondary-actions">
            <button
              type="button"
              className="btn btn-sun pdp-buy-now-btn"
              disabled={variantStock <= 0}
              onClick={() => buyNow(product.id, sizeIdx, colorIdx, clampedQty)}
            >
              Buy now
            </button>
            <button
              type="button"
              className={`btn btn-sm ${compared ? "btn-soft" : "btn-outline"}`}
              aria-pressed={compared}
              onClick={() => toggleCompare(product.id)}
            >
              {compared ? "Comparing" : "Compare"}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleShare}
            >
              Share
            </button>
          </div>

          {/* Closed "Details" section */}
          <details className="details-disclosure">
            <summary>Details</summary>
            <div className="details-body">
              <p className="details-desc">{product.desc}</p>
              <dl className="specs-list">
                <div>
                  <dt>Selected SKU</dt>
                  <dd>{sku}</dd>
                </div>
                <div>
                  <dt>Selected variant</dt>
                  <dd>
                    {activeVariant.colourName} · {activeSizeLabel} ({variantStock} sample
                    stock)
                  </dd>
                </div>
                {product.specs.map(([label, val]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
                <div>
                  <dt>Listing notice</dt>
                  <dd>Sample product and price for preview</dd>
                </div>
              </dl>
            </div>
          </details>
        </section>
      </div>

      {relatedInCategory.length > 0 && (
        <section
          className="pdp-related-section"
          aria-labelledby="pdp-related-heading"
        >
          <div className="home-white-head">
            <h2 id="pdp-related-heading" className="home-white-title">
              More in {categoryLabel}
            </h2>
            <Link href={categoryHref} className="pdp-back-link">
              View all in {categoryLabel}
            </Link>
          </div>
          <div className="home-product-grid">
            {relatedInCategory.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function ProductPageBridge() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { products } = useStore();
  const productId = typeof params?.id === "string" ? params.id : "";

  const product = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  );

  const rawColor = Number(searchParams.get("color"));
  const initialColorIdx =
    Number.isInteger(rawColor) && rawColor >= 0 ? rawColor : 0;

  if (!product) {
    return (
      <main className="wrap product-page-wrap">
        <div className="empty-state-card">
          <h1>Product not found</h1>
          <p>This item is not in the current sample catalog.</p>
          <Link href="/" className="btn btn-sun" style={{ textDecoration: "none" }}>
            Return to Kesar
          </Link>
        </div>
      </main>
    );
  }

  return (
    <ProductDetailContent
      key={`${product.id}_${initialColorIdx}`}
      product={product}
      initialColorIdx={initialColorIdx}
    />
  );
}

export function ProductPageView() {
  return (
    <Suspense fallback={<main className="wrap product-page-wrap" />}>
      <ProductPageBridge />
    </Suspense>
  );
}
