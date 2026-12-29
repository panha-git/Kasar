"use client";

import React from "react";
import { GALLERY_ANGLES } from "@/data/catalog";
import type { GalleryAngle, Product, ProductColorVariant } from "@/types/store";

export function getProductColorVariant(
  product: Product,
  colorIndex: number
): ProductColorVariant {
  const safeIdx = Math.min(
    Math.max(0, colorIndex),
    Math.max(0, (product.variants?.length ?? product.colors.length) - 1)
  );
  if (product.variants && product.variants[safeIdx]) {
    return product.variants[safeIdx];
  }
  const fallback = product.colors[safeIdx] ?? ["Default", "#0F3D34", "#F4F5F2"];
  return {
    colourName: fallback[0],
    swatchHex: fallback[1],
    softBg: fallback[2],
    images: safeIdx === 0 ? [product.photo] : [],
    skuCode: fallback[0].replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 3),
  };
}

interface ProductVariantMediaProps {
  product: Product;
  colorIndex: number;
  sizeLabel?: string;
  sku?: string;
  angle?: GalleryAngle;
  onSelectAngle?: (next: GalleryAngle) => void;
  showThumbnails?: boolean;
  showCaption?: boolean;
  compact?: boolean;
  imgClassName?: string;
  loading?: "eager" | "lazy";
}

/**
 * Single shared product variant gallery used across Product Page, Quick View,
 * Product Cards, and Cart.
 *
 * Rules strictly enforced:
 * - Never fakes colours with CSS filters, overlays, blend modes, or background tints.
 * - Replaces the whole main photo and all thumbnails with the selected colour's own `images[]`.
 * - When a colour has no real photographs yet (`images.length === 0`), displays an honest
 *   "Photo coming soon" state with the variant's colour swatch, name, and SKU.
 */
export function ProductVariantGallery({
  product,
  colorIndex,
  sizeLabel,
  sku,
  angle = "front",
  onSelectAngle,
  showThumbnails = false,
  showCaption = false,
  compact = false,
  imgClassName = "",
  loading = "lazy",
}: ProductVariantMediaProps) {
  const variant = getProductColorVariant(product, colorIndex);
  const hasRealPhoto = variant.images.length > 0;
  const primaryImage = variant.images[0] ?? null;

  const angleIndex =
    angle === "front" ? 0 : angle === "detail" ? 1 : 2;
  const activeImage = hasRealPhoto
    ? variant.images[angleIndex] ?? primaryImage
    : null;

  const angleClass =
    !compact && hasRealPhoto && variant.images.length === 1
      ? angle === "detail"
        ? "pdp-real-photo pdp-real-photo-detail"
        : angle === "scale"
          ? "pdp-real-photo pdp-real-photo-scale"
          : "pdp-real-photo"
      : "";

  const angleLabel =
    GALLERY_ANGLES.find((g) => g.id === angle)?.label ?? "Front view";

  const captionParts = [variant.colourName];
  if (sizeLabel) captionParts.push(sizeLabel);
  if (showThumbnails) captionParts.push(angleLabel);

  const renderMainFrame = () => {
    if (!activeImage) {
      return (
        <div
          className={`variant-coming-soon ${compact ? "is-compact" : ""}`}
          role="img"
          aria-label={`${product.title} in ${variant.colourName} — photo coming soon`}
        >
          <span
            className="variant-coming-swatch"
            style={{ backgroundColor: variant.swatchHex }}
            aria-hidden="true"
          />
          <strong className="variant-coming-colour">{variant.colourName}</strong>
          <span className="variant-coming-label">Photo coming soon</span>
          {!compact && sku && (
            <span className="variant-coming-sku">SKU {sku}</span>
          )}
        </div>
      );
    }

    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        key={`${product.id}_${colorIndex}_${activeImage}`}
        src={activeImage}
        alt={`${product.title} — ${variant.colourName}${sizeLabel ? `, ${sizeLabel}` : ""}`}
        loading={loading}
        className={`variant-real-img ${angleClass} ${imgClassName}`.trim()}
      />
    );
  };

  if (!showThumbnails) {
    return (
      <div className="variant-frame-single">
        {renderMainFrame()}
        {showCaption && (
          <div className="pdp-photo-caption pdp-photo-caption-overlay">
            <span
              className="pdp-caption-dot"
              style={{ backgroundColor: variant.swatchHex }}
              aria-hidden="true"
            />
            <span>{captionParts.join(" · ")}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="pdp-gallery" aria-label="Product photos">
      <div className="pdp-main-photo pdp-main-photo-real">
        {renderMainFrame()}
        {showCaption && (
          <div className="pdp-photo-caption pdp-photo-caption-overlay">
            <span
              className="pdp-caption-dot"
              style={{ backgroundColor: variant.swatchHex }}
              aria-hidden="true"
            />
            <span>
              {hasRealPhoto
                ? captionParts.join(" · ")
                : `${variant.colourName}${sizeLabel ? ` · ${sizeLabel}` : ""} · Photo coming soon`}
            </span>
          </div>
        )}
      </div>

      <div
        className="pdp-thumbs"
        role="group"
        aria-label="Choose product photo view"
      >
        {GALLERY_ANGLES.map((item, idx) => {
          const active = angle === item.id;
          const thumbSrc = hasRealPhoto
            ? variant.images[idx] ?? primaryImage
            : null;
          const thumbZoomClass =
            hasRealPhoto && variant.images.length === 1
              ? item.id === "detail"
                ? "pdp-thumb-img pdp-real-photo-detail"
                : item.id === "scale"
                  ? "pdp-thumb-img pdp-real-photo-scale"
                  : "pdp-thumb-img"
              : "pdp-thumb-img";

          return (
            <button
              key={item.id}
              type="button"
              className="pdp-thumb-btn pdp-thumb-real"
              aria-pressed={active}
              disabled={!hasRealPhoto}
              onClick={() => onSelectAngle?.(item.id)}
            >
              <div className="pdp-thumb-img-box">
                {thumbSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={thumbSrc}
                    alt={`${product.title} ${item.label} in ${variant.colourName}`}
                    className={thumbZoomClass}
                  />
                ) : (
                  <div className="variant-thumb-coming" aria-hidden="true">
                    <span
                      className="variant-thumb-dot"
                      style={{ backgroundColor: variant.swatchHex }}
                    />
                  </div>
                )}
              </div>
              <span className="pdp-thumb-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
