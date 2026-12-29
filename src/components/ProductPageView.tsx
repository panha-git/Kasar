"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import {
  buildVariantSku,
  GALLERY_ANGLES,
  getVariantPrice,
  getVariantStock,
  SAMPLE_DATA_LABEL,
} from "@/data/catalog";
import { UiIcon } from "@/components/Icons";
import type { GalleryAngle, Product } from "@/types/store";

function ProductDetailContent({ product }: { product: Product }) {
  const {
    stores,
    categories,
    addToCart,
    toggleWishlist,
    isWishlisted,
    recordProductView,
  } = useStore();

  const defaultSizeIdx = Math.max(
    0,
    product.sizes.findIndex((s) => s[1] === 0)
  );

  const [sizeIdx, setSizeIdx] = useState(defaultSizeIdx);
  const [colorIdx, setColorIdx] = useState(0);
  const [angle, setAngle] = useState<GalleryAngle>("front");

  useEffect(() => {
    recordProductView(product.id);
  }, [product.id, recordProductView]);

  const store = stores.find((s) => s.id === product.store_id);
  const category = categories.find((c) => c.id === product.category_id);
  const activeColor = product.colors[colorIdx] ?? product.colors[0];
  const activeSizeLabel = product.sizes[sizeIdx]?.[0] ?? "Standard";
  const unitPrice = getVariantPrice(product, sizeIdx);
  const variantStock = getVariantStock(product, sizeIdx, colorIdx);
  const sku = buildVariantSku(product, sizeIdx, colorIdx);
  const saved = isWishlisted(product.id);
  const qualifiesFreeDelivery = unitPrice >= product.freeDeliveryOver;
  const categoryHref = category ? `/category/${category.id}` : "/#categories";

  const photoTransformClass =
    angle === "detail"
      ? "pdp-real-photo pdp-real-photo-detail"
      : angle === "scale"
        ? "pdp-real-photo pdp-real-photo-scale"
        : "pdp-real-photo";

  return (
    <main className="wrap product-page-wrap">
      <div className="pdp-topbar">
        <nav aria-label="Breadcrumb" className="pdp-breadcrumb">
          <Link href={categoryHref} className="pdp-back-link">
            <UiIcon name="arrow-left" size={16} />
            <span>{category ? category.name_en : "Categories"}</span>
          </Link>
        </nav>

        <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
          Sample product &amp; price
        </span>
      </div>

      <div className="pdp-grid">
        {/* Left: Real Photo Gallery */}
        <section className="pdp-gallery" aria-label="Product photos">
          <div className="pdp-main-photo pdp-main-photo-real">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.photo}
              alt={`${product.title} — ${activeColor[0]}, ${activeSizeLabel}`}
              className={photoTransformClass}
            />
            <div className="pdp-photo-caption pdp-photo-caption-overlay">
              <span
                className="pdp-caption-dot"
                style={{ backgroundColor: activeColor[1] }}
                aria-hidden="true"
              />
              <span>
                {activeColor[0]} · {activeSizeLabel} ·{" "}
                {GALLERY_ANGLES.find((g) => g.id === angle)?.label}
              </span>
            </div>
          </div>

          <div
            className="pdp-thumbs"
            role="group"
            aria-label="Choose product photo view"
          >
            {GALLERY_ANGLES.map((item) => {
              const active = angle === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="pdp-thumb-btn pdp-thumb-real"
                  aria-pressed={active}
                  onClick={() => setAngle(item.id)}
                >
                  <div className="pdp-thumb-img-box">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.photo}
                      alt={`${product.title} ${item.label}`}
                      className={
                        item.id === "detail"
                          ? "pdp-thumb-img pdp-real-photo-detail"
                          : item.id === "scale"
                            ? "pdp-thumb-img pdp-real-photo-scale"
                            : "pdp-thumb-img"
                      }
                    />
                  </div>
                  <span className="pdp-thumb-label">{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Info, Variants, Seller, Delivery/Returns, Actions, Closed Details */}
        <section className="pdp-info" aria-label="Product options and purchase">
          <div className="pdp-header-block">
            <h1 className="pdp-title">{product.title}</h1>
            <div className="pdp-price-row">
              <span className="pdp-price">${unitPrice}</span>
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

          {/* Seller card: name, verification status, honest rating */}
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
                    <span className="pill-badge pill-soft">Not verified</span>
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
                More in {category?.name_en ?? "shop"}
              </Link>
            </div>
          )}

          {/* Colour variants */}
          <div className="pdp-variant-group">
            <div className="pdp-variant-label">
              Colour: <strong>{activeColor[0]}</strong>
            </div>
            <div
              className="pdp-variant-options"
              role="group"
              aria-label="Choose colour"
            >
              {product.colors.map(([name, hex], idx) => {
                const selected = idx === colorIdx;
                const stockForColor = getVariantStock(product, sizeIdx, idx);
                return (
                  <button
                    key={name}
                    type="button"
                    className="chip"
                    aria-pressed={selected}
                    onClick={() => setColorIdx(idx)}
                  >
                    <span
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: hex,
                        border: "1px solid rgba(0,0,0,0.22)",
                        flexShrink: 0,
                      }}
                      aria-hidden="true"
                    />
                    <span>{name}</span>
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
                    onClick={() => setSizeIdx(idx)}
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

          {/* Add to cart & Heart */}
          <div className="pdp-actions">
            <button
              type="button"
              className="btn btn-plum pdp-add-btn"
              disabled={variantStock <= 0}
              onClick={() => addToCart(product.id, sizeIdx, colorIdx, 1)}
            >
              <UiIcon name="bag" size={18} />
              <span>
                {variantStock > 0
                  ? `Add to cart · $${unitPrice}`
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
                    {activeColor[0]} · {activeSizeLabel} ({variantStock} sample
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
    </main>
  );
}

export function ProductPageView() {
  const params = useParams<{ id: string }>();
  const { products } = useStore();
  const productId = typeof params?.id === "string" ? params.id : "";

  const product = useMemo(
    () => products.find((p) => p.id === productId) ?? null,
    [products, productId]
  );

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

  return <ProductDetailContent key={product.id} product={product} />;
}
