"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import {
  getProductColorVariant,
  ProductVariantGallery,
} from "@/components/ProductVariantGallery";
import type { Product } from "@/types/store";

/**
 * Interactive Kesar product card:
 * - Uses the shared ProductVariantGallery (never fakes colours with CSS filters/overlays).
 * - Clicking a colour swatch switches to that colour's real photo (or honest "Photo coming soon").
 * - Selected colour carries cleanly to the Product Page and Quick View.
 */
export function ProductCard({ product }: { product: Product }) {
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
  const activeVariant = getProductColorVariant(product, activeColorIdx);
  const productHref =
    activeColorIdx > 0
      ? `/product/${product.id}?color=${activeColorIdx}`
      : `/product/${product.id}`;

  return (
    <article className="product-card minimal-card interactive-card">
      <div className="card-media-stage">
        <Link
          href={productHref}
          className="minimal-card-media-link"
          aria-label={`${product.title} in ${activeVariant.colourName}, $${product.base} (sample price)`}
        >
          <div className="minimal-card-photo-wrap">
            <ProductVariantGallery
              product={product}
              colorIndex={activeColorIdx}
              compact
              imgClassName="minimal-card-photo is-primary"
            />
          </div>
        </Link>

        {/* Heart button (top-right) */}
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

        {/* Interactive action bar: Compare + Quick view (always visible on phones) */}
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

      <div className="minimal-card-info">
        <Link href={productHref} className="minimal-card-info-link">
          <h3 className="minimal-card-title">{product.title}</h3>
        </Link>

        <div className="card-price-swatches">
          <Link href={productHref} className="minimal-card-price-link">
            <div className="minimal-card-price">${product.base}</div>
          </Link>

          {product.variants.length > 0 && (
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
