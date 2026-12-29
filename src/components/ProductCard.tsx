"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import type { Product } from "@/types/store";

/**
 * Clean marketplace product card:
 * Photo (real licensed photograph), name, price, heart button.
 * No long description, no invented ratings or sales counts.
 */
export function ProductCard({ product }: { product: Product }) {
  const { toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(product.id);

  return (
    <article className="product-card minimal-card">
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

      <Link
        href={`/product/${product.id}`}
        className="minimal-card-link"
        aria-label={`${product.title}, $${product.base} (sample price)`}
      >
        <div className="minimal-card-photo-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.photo}
            alt={product.title}
            className="minimal-card-photo"
            loading="lazy"
          />
        </div>

        <div className="minimal-card-info">
          <h3 className="minimal-card-title">{product.title}</h3>
          <div className="minimal-card-price">${product.base}</div>
        </div>
      </Link>
    </article>
  );
}
