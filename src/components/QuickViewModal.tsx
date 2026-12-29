"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { buildVariantSku, getVariantPrice, getVariantStock } from "@/data/catalog";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import {
  getProductColorVariant,
  ProductVariantGallery,
} from "@/components/ProductVariantGallery";
import type { Product } from "@/types/store";

function QuickViewContent({
  product,
  initialColorIndex,
  onClose,
}: {
  product: Product;
  initialColorIndex: number;
  onClose: () => void;
}) {
  const { addToCart, buyNow, toggleWishlist, isWishlisted, stores } = useStore();
  const defaultSizeIdx = Math.max(
    0,
    product.sizes.findIndex((s) => s[1] === 0)
  );
  const safeInitColor = Math.min(
    Math.max(0, initialColorIndex),
    Math.max(0, product.colors.length - 1)
  );

  const [sizeIndex, setSizeIndex] = useState(defaultSizeIdx);
  const [colorIndex, setColorIndex] = useState(safeInitColor);
  const [qty, setQty] = useState(1);

  const activeVariant = getProductColorVariant(product, colorIndex);
  const selectedSize = product.sizes[sizeIndex] ?? product.sizes[0];
  const price = getVariantPrice(product, sizeIndex);
  const stock = getVariantStock(product, sizeIndex, colorIndex);
  const sku = buildVariantSku(product, sizeIndex, colorIndex);
  const clampedQty = stock > 0 ? Math.min(qty, stock) : 1;
  const totalPrice = price * clampedQty;
  const saved = isWishlisted(product.id);
  const store = stores.find((s) => s.id === product.store_id);
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > price
      ? Math.round(((product.compareAtPrice - price) / product.compareAtPrice) * 100)
      : null;

  const handleSelectColor = (idx: number) => {
    setColorIndex(idx);
    const nextStock = getVariantStock(product, sizeIndex, idx);
    if (nextStock > 0) {
      setQty((q) => Math.min(q, nextStock));
    }
  };

  const handleSelectSize = (idx: number) => {
    setSizeIndex(idx);
    const nextStock = getVariantStock(product, idx, colorIndex);
    if (nextStock > 0) {
      setQty((q) => Math.min(q, nextStock));
    }
  };

  const handleAdd = () => {
    const ok = addToCart(product.id, sizeIndex, colorIndex, clampedQty);
    if (ok) onClose();
  };

  const handleBuyNow = () => {
    onClose();
    buyNow(product.id, sizeIndex, colorIndex, clampedQty);
  };

  const productHref =
    colorIndex > 0
      ? `/product/${product.id}?color=${colorIndex}`
      : `/product/${product.id}`;

  return (
    <div className="qv-shell">
      <button
        type="button"
        className="qv-close-btn"
        onClick={onClose}
        aria-label="Close quick view"
      >
        <UiIcon name="close" size={18} />
      </button>

      <div className="qv-grid">
        <div className="qv-media">
          <ProductVariantGallery
            product={product}
            colorIndex={colorIndex}
            sizeLabel={selectedSize?.[0]}
            sku={sku}
            imgClassName="qv-img"
            loading="eager"
          />
        </div>

        <div className="qv-details">
          <div className="qv-meta-top">
            {store && (
              <span className="qv-seller">
                {store.name}
                {store.verified ? " · Verified" : ""}
              </span>
            )}
            <span className="qv-sample-tag">Sample price</span>
          </div>

          <h2 id="quick-view-title" className="qv-title">
            {product.title}
          </h2>

          <div className="qv-price-row">
            <span className="qv-price">${price}</span>
            {product.compareAtPrice && product.compareAtPrice > price && (
              <span className="pdp-compare-price">${product.compareAtPrice}</span>
            )}
            {discountPct && (
              <span className="pdp-discount-badge">-{discountPct}%</span>
            )}
            <span
              className={`qv-stock-pill ${
                stock === 0 ? "is-out" : stock <= 3 ? "is-low" : "is-in"
              }`}
            >
              {stock === 0
                ? "Out of stock"
                : stock <= 3
                  ? `Only ${stock} left`
                  : `${stock} in stock`}
            </span>
          </div>

          {/* Colour selector */}
          <div className="qv-group">
            <div className="qv-label">
              Colour: <strong>{activeVariant.colourName}</strong>
              {activeVariant.images.length === 0 && (
                <span className="chip-photo-soon-note"> · Photo coming soon</span>
              )}
            </div>
            <div className="qv-colors" role="group" aria-label="Choose colour">
              {product.variants.map((v, idx) => (
                <button
                  key={v.colourName}
                  type="button"
                  className={`qv-swatch ${v.images.length === 0 ? "is-photo-soon" : ""}`}
                  aria-pressed={idx === colorIndex}
                  aria-label={
                    v.images.length === 0
                      ? `Select colour ${v.colourName} (photo coming soon)`
                      : `Select colour ${v.colourName}`
                  }
                  title={
                    v.images.length === 0
                      ? `${v.colourName} (Photo coming soon)`
                      : v.colourName
                  }
                  onClick={() => handleSelectColor(idx)}
                >
                  <span
                    className="qv-swatch-dot"
                    style={{ backgroundColor: v.swatchHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="qv-group">
            <div className="qv-label">
              {product.sizeLabel}: <strong>{selectedSize?.[0]}</strong>
            </div>
            <div
              className="qv-sizes"
              role="group"
              aria-label={`Choose ${product.sizeLabel.toLowerCase()}`}
            >
              {product.sizes.map(([label, delta], idx) => {
                const variantAvail = getVariantStock(product, idx, colorIndex);
                return (
                  <button
                    key={label}
                    type="button"
                    className="qv-size-btn"
                    aria-pressed={idx === sizeIndex}
                    onClick={() => handleSelectSize(idx)}
                  >
                    <span>{label}</span>
                    {delta !== 0 && (
                      <span className="qv-size-delta">
                        {delta > 0 ? ` +$${delta}` : ` -$${Math.abs(delta)}`}
                      </span>
                    )}
                    {variantAvail === 0 && (
                      <span className="qv-size-delta"> (0)</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + SKU */}
          <div className="qv-qty-sku-row">
            <div className="pdp-qty-stepper" aria-label="Quantity">
              <button
                type="button"
                className="pdp-qty-btn"
                aria-label="Decrease quantity"
                disabled={clampedQty <= 1 || stock <= 0}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <UiIcon name="minus" size={14} />
              </button>
              <span className="pdp-qty-val" aria-live="polite">
                {stock > 0 ? clampedQty : 0}
              </span>
              <button
                type="button"
                className="pdp-qty-btn"
                aria-label="Increase quantity"
                disabled={clampedQty >= stock || stock <= 0}
                onClick={() => setQty((q) => Math.min(stock, q + 1))}
              >
                <UiIcon name="plus" size={14} />
              </button>
            </div>
            <span className="qv-sku-meta">SKU {sku}</span>
          </div>

          <div className="qv-actions">
            <button
              type="button"
              className="btn btn-plum qv-add-btn"
              disabled={stock <= 0}
              onClick={handleAdd}
            >
              {stock <= 0 ? "Out of stock" : `Add to cart · $${totalPrice}`}
            </button>
            <button
              type="button"
              className="btn btn-outline qv-heart-btn"
              aria-pressed={saved}
              aria-label={saved ? "Remove from Liked" : "Save to Liked"}
              onClick={() => toggleWishlist(product.id)}
            >
              <UiIcon name="heart" size={18} filled={saved} />
            </button>
          </div>

          {stock > 0 && (
            <button
              type="button"
              className="btn btn-sun qv-buy-btn"
              onClick={handleBuyNow}
            >
              Buy now
            </button>
          )}

          <Link
            href={productHref}
            className="qv-full-link"
            onClick={onClose}
          >
            View full product details
          </Link>
        </div>
      </div>
    </div>
  );
}

export function QuickViewModal() {
  const { quickViewProductId, quickViewColorIndex, closeQuickView, products } =
    useStore();
  const product = quickViewProductId
    ? products.find((p) => p.id === quickViewProductId) ?? null
    : null;

  return (
    <ModalDialog
      open={Boolean(product)}
      onClose={closeQuickView}
      labelledBy="quick-view-title"
      variant="modal-md"
    >
      {product ? (
        <QuickViewContent
          key={`${product.id}_${quickViewColorIndex}`}
          product={product}
          initialColorIndex={quickViewColorIndex}
          onClose={closeQuickView}
        />
      ) : null}
    </ModalDialog>
  );
}
