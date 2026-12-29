"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import type { Product } from "@/types/store";

/**
 * Interactive Kesar product card:
 * - On hover (desktop): gentle lift + smooth crossfade to second real photo.
 * - Controls: Heart (Liked), Compare, and Quick view.
 *   Always visible on phones/touch; crisp reveal on hover/focus on desktop.
 * - Clean minimal copy: photo, name, price only. No invented ratings.
 */
export function ProductCard({ product }: { product: Product }) {
  const {
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    isCompared,
    openQuickView,
  } = useStore();
  const saved = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const hasSecondPhoto =
    Boolean(product.secondaryPhoto) && product.secondaryPhoto !== product.photo;

  return (
    <article className="product-card minimal-card interactive-card">
      <div className="card-media-stage">
        <Link
          href={`/product/${product.id}`}
          className="minimal-card-media-link"
          aria-label={`${product.title}, $${product.base} (sample price)`}
        >
          <div className="minimal-card-photo-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.photo}
              alt={product.title}
              className="minimal-card-photo is-primary"
              loading="lazy"
            />
            {hasSecondPhoto && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.secondaryPhoto}
                alt=""
                aria-hidden="true"
                className="minimal-card-photo is-secondary"
                loading="lazy"
              />
            )}
          </div>
        </Link>

        {/* Heart button (top-right, always easy to tap) */}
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
            onClick={() => openQuickView(product.id)}
          >
            Quick view
          </button>
        </div>
      </div>

      <Link href={`/product/${product.id}`} className="minimal-card-info-link">
        <div className="minimal-card-info">
          <h3 className="minimal-card-title">{product.title}</h3>
          <div className="minimal-card-price">${product.base}</div>
        </div>
      </Link>
    </article>
  );
}
