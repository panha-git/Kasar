"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { getVariantPrice, getVariantStock } from "@/data/catalog";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import type { Product } from "@/types/store";

function QuickViewContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart, toggleWishlist, isWishlisted, stores } = useStore();
  const [sizeIndex, setSizeIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);

  const selectedColor = product.colors[colorIndex] ?? product.colors[0];
  const selectedSize = product.sizes[sizeIndex] ?? product.sizes[0];
  const price = getVariantPrice(product, sizeIndex);
  const stock = getVariantStock(product, sizeIndex, colorIndex);
  const saved = isWishlisted(product.id);
  const store = stores.find((s) => s.id === product.store_id);

  const handleAdd = () => {
    const ok = addToCart(product.id, sizeIndex, colorIndex, 1);
    if (ok) onClose();
  };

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
        <div
          className="qv-media"
          style={{ backgroundColor: selectedColor?.[2] ?? "#F3F4F1" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.photo}
            alt={`${product.title} in ${selectedColor?.[0] ?? "default"}`}
            className="qv-img"
          />
        </div>

        <div className="qv-details">
          <div className="qv-meta-top">
            {store && (
              <span className="qv-seller">
                {store.name}
                {store.verified ? " · Sample verified" : ""}
              </span>
            )}
            <span className="qv-sample-tag">Sample price</span>
          </div>

          <h2 id="quick-view-title" className="qv-title">
            {product.title}
          </h2>

          <div className="qv-price-row">
            <span className="qv-price">${price}</span>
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
              Colour: <strong>{selectedColor?.[0]}</strong>
            </div>
            <div className="qv-colors">
              {product.colors.map(([name, hex], idx) => (
                <button
                  key={name}
                  type="button"
                  className="qv-swatch"
                  aria-pressed={idx === colorIndex}
                  aria-label={`Select colour ${name}`}
                  title={name}
                  onClick={() => setColorIndex(idx)}
                >
                  <span
                    className="qv-swatch-dot"
                    style={{ backgroundColor: hex }}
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
            <div className="qv-sizes">
              {product.sizes.map(([label], idx) => (
                <button
                  key={label}
                  type="button"
                  className="qv-size-btn"
                  aria-pressed={idx === sizeIndex}
                  onClick={() => setSizeIndex(idx)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="qv-actions">
            <button
              type="button"
              className="btn btn-plum qv-add-btn"
              disabled={stock <= 0}
              onClick={handleAdd}
            >
              {stock <= 0 ? "Out of stock" : `Add to cart · $${price}`}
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

          <Link
            href={`/product/${product.id}`}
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
  const { quickViewProductId, closeQuickView, products } = useStore();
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
          key={product.id}
          product={product}
          onClose={closeQuickView}
        />
      ) : null}
    </ModalDialog>
  );
}
