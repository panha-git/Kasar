"use client";

import React, { useId } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "@/components/ModalDialog";
import { ProductArtwork, UiIcon } from "@/components/Icons";

export function WishlistDrawer() {
  const {
    wishlist,
    products,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    addToCart,
  } = useStore();

  const titleId = useId();
  const savedProducts = wishlist
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <ModalDialog
      open={wishlistOpen}
      onClose={() => setWishlistOpen(false)}
      labelledBy={titleId}
      variant="drawer"
    >
      <div className="modal-header">
        <div>
          <h1 id={titleId} className="modal-title">
            Saved Wishlist ({savedProducts.length})
          </h1>
          <div style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
            Items synced locally for quick comparison and checkout
          </div>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={() => setWishlistOpen(false)}
          aria-label="Close wishlist"
          autoFocus
        >
          <UiIcon name="close" size={16} />
        </button>
      </div>

      <div className="drawer-body">
        {savedProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "54px 12px" }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: "var(--plum-soft)",
                color: "var(--ink)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 14px",
              }}
            >
              <UiIcon name="heart" size={24} />
            </div>
            <h2 style={{ margin: "0 0 6px", fontSize: "1.05rem", fontWeight: 800 }}>
              No saved items yet
            </h2>
            <p style={{ margin: "0 0 18px", color: "var(--mute)", fontSize: "0.88rem" }}>
              Tap the heart icon on any product card to bookmark favorites here.
            </p>
            <button
              type="button"
              className="btn btn-plum"
              onClick={() => setWishlistOpen(false)}
            >
              Discover Products
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {savedProducts.map((product) => {
              const defSizeIdx = Math.max(
                0,
                product.sizes.findIndex((s) => s[1] === 0)
              );
              return (
                <div
                  key={product.id}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 12,
                    borderRadius: 14,
                    border: "1px solid var(--line)",
                    background: "var(--card-2)",
                  }}
                >
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: 12,
                      background: product.colors[0][2],
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <ProductArtwork
                      icon={product.icon}
                      colorHex={product.colors[0][1]}
                      isBottle={product.isBottle}
                      sku={product.sku}
                      size={50}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <strong style={{ fontSize: "0.9rem" }}>{product.title}</strong>
                      <strong>${product.base}</strong>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--mute)", marginTop: 2 }}>
                      {product.rating !== null
                        ? `★ ${product.rating.toFixed(1)} · `
                        : ""}
                      {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
                    </div>

                    <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn btn-plum btn-sm"
                        disabled={product.stock <= 0}
                        onClick={() => addToCart(product.id, defSizeIdx, 0, 1)}
                      >
                        Move to Bag
                      </button>
                      <Link
                        href={`/product/${product.id}`}
                        className="btn btn-outline btn-sm"
                        style={{ textDecoration: "none" }}
                        onClick={() => setWishlistOpen(false)}
                      >
                        View product
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        aria-label={`Remove ${product.title} from wishlist`}
                        onClick={() => toggleWishlist(product.id)}
                      >
                        <UiIcon name="trash" size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
