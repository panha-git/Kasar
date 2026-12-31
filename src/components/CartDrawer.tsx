"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import {
  buildVariantSku,
  FREE_SHIPPING_THRESHOLD,
  getVariantPrice,
} from "@/data/catalog";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import { ProductVariantGallery } from "@/components/ProductVariantGallery";

export function CartDrawer() {
  const {
    cart,
    products,
    cartSummary,
    promoCode,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    updateCartQty,
    removeFromCart,
    moveCartToWishlist,
    applyPromoCode,
    removePromoCode,
  } = useStore();

  const titleId = useId();
  const [promoInput, setPromoInput] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const shippingProgress = Math.min(
    100,
    Math.round((cartSummary.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput("");
  };

  return (
    <ModalDialog
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      labelledBy={titleId}
      variant="drawer"
    >
      <div className="modal-header">
        <div>
          <h1 id={titleId} className="modal-title">
            Shopping Bag ({cartSummary.itemCount})
          </h1>
          <div style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
            {cartSummary.freeShippingRemaining > 0
              ? `Add $${cartSummary.freeShippingRemaining.toFixed(0)} more for free standard shipping`
              : "You unlocked free standard shipping!"}
          </div>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={() => setCartOpen(false)}
          aria-label="Close shopping bag"
          autoFocus
        >
          <UiIcon name="close" size={16} />
        </button>
      </div>

      {/* Free Shipping Bar */}
      <div style={{ padding: "10px 20px 0" }}>
        <div className="progress-track" aria-hidden="true">
          <div
            className="progress-fill"
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      <div className="drawer-body">
        {cart.length === 0 ? (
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
              <UiIcon name="bag" size={24} />
            </div>
            <h2 style={{ margin: "0 0 6px", fontSize: "1.05rem", fontWeight: 800 }}>
              Your bag is empty
            </h2>
            <p style={{ margin: "0 0 18px", color: "var(--mute)", fontSize: "0.88rem" }}>
              Explore sample products across the marketplace categories to start building a local preview cart.
            </p>
            <button
              type="button"
              className="btn btn-plum"
              onClick={() => setCartOpen(false)}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {cart.map((item) => {
              const product = productMap.get(item.productId);
              if (!product) return null;
              const sizeLabel = product.sizes[item.sizeIndex]?.[0] ?? "STD";
              const color = product.colors[item.colorIndex] ?? product.colors[0];
              const unitPrice = getVariantPrice(product, item.sizeIndex);
              const sku = buildVariantSku(product, item.sizeIndex, item.colorIndex);

              return (
                <div
                  key={item.key}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: 12,
                    borderRadius: 14,
                    border: "1px solid var(--line)",
                    background: "var(--card-2)",
                  }}
                >
                  <Link
                    href={`/product/${product.id}?color=${item.colorIndex}`}
                    onClick={() => setCartOpen(false)}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 12,
                      background: "var(--card)",
                      overflow: "hidden",
                      flexShrink: 0,
                      display: "block",
                    }}
                    aria-label={`Inspect ${product.title} in ${color[0]}`}
                  >
                    <ProductVariantGallery
                      product={product}
                      colorIndex={item.colorIndex}
                      compact
                    />
                  </Link>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        alignItems: "flex-start",
                      }}
                    >
                      <strong style={{ fontSize: "0.9rem", lineHeight: 1.25 }}>
                        {product.title}
                      </strong>
                      <strong style={{ fontSize: "0.92rem", flexShrink: 0 }}>
                        ${(unitPrice * item.qty).toFixed(0)}
                      </strong>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--mute)", marginTop: 2 }}>
                      {sizeLabel} · {color[0]} · {sku}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        marginTop: 10,
                      }}
                    >
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          border: "1px solid var(--line)",
                          borderRadius: 10,
                          background: "var(--card)",
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ padding: "4px 8px", background: "transparent" }}
                          aria-label="Decrease item quantity"
                          onClick={() => updateCartQty(item.key, item.qty - 1)}
                        >
                          <UiIcon name="minus" size={12} />
                        </button>
                        <span
                          style={{
                            minWidth: 24,
                            textAlign: "center",
                            fontSize: "0.84rem",
                            fontWeight: 700,
                          }}
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ padding: "4px 8px", background: "transparent" }}
                          aria-label="Increase item quantity"
                          onClick={() => updateCartQty(item.key, item.qty + 1)}
                        >
                          <UiIcon name="plus" size={12} />
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ padding: "5px 9px", fontSize: "0.75rem" }}
                          onClick={() => moveCartToWishlist(item.key)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          style={{ padding: "5px 8px" }}
                          aria-label={`Remove ${product.title}`}
                          onClick={() => removeFromCart(item.key)}
                        >
                          <UiIcon name="trash" size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Promo Code Box */}
            <div
              style={{
                padding: 12,
                borderRadius: 14,
                border: "1px dashed var(--line)",
                background: "var(--card)",
              }}
            >
              {process.env.NODE_ENV !== "development" ? (
                <p className="info-body">Promotion codes are unavailable until marketplace services are connected.</p>
              ) : promoCode ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="pill-badge pill-ok">{promoCode}</span>
                    <span style={{ fontSize: "0.82rem", color: "var(--mute)" }}>
                      {cartSummary.promoLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      removePromoCode();
                      setPromoFeedback(null);
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo}>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="text"
                      className="input"
                      style={{ minHeight: 36 }}
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (e.g. KESAR10)"
                      aria-label="Promo code"
                    />
                    <button type="submit" className="btn btn-soft btn-sm">
                      Apply
                    </button>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      flexWrap: "wrap",
                      marginTop: 8,
                    }}
                  >
                    {["KESAR10", "FREESHIP", "SAVE20"].map((code) => (
                      <button
                        key={code}
                        type="button"
                        className="chip"
                        style={{ padding: "3px 9px", fontSize: "0.73rem" }}
                        onClick={() => {
                          const res = applyPromoCode(code);
                          setPromoFeedback(res);
                        }}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                  {promoFeedback && !promoFeedback.ok && (
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "0.76rem",
                        color: "var(--err)",
                      }}
                    >
                      {promoFeedback.message}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        )}
      </div>

      {cart.length > 0 && (
        <div className="drawer-footer">
          <div style={{ display: "grid", gap: 6, fontSize: "0.88rem", marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--mute)" }}>Subtotal</span>
              <strong>${cartSummary.subtotal.toFixed(2)}</strong>
            </div>
            {cartSummary.discount > 0 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "var(--ok)",
                }}
              >
                <span>Promo ({promoCode})</span>
                <strong>-${cartSummary.discount.toFixed(2)}</strong>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--mute)" }}>Standard Shipping</span>
              <strong>
                {cartSummary.shippingCost === 0
                  ? "FREE"
                  : `$${cartSummary.shippingCost.toFixed(2)}`}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--mute)" }}>Estimated Tax (8%)</span>
              <strong>${cartSummary.tax.toFixed(2)}</strong>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 8,
                borderTop: "1px solid var(--line)",
                fontSize: "1.05rem",
              }}
            >
              <strong>Total</strong>
              <strong>${cartSummary.total.toFixed(2)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-plum"
            style={{ width: "100%", height: 46 }}
            onClick={() => {
              setCartOpen(false);
              setCheckoutOpen(true);
            }}
          >
            Proceed to Checkout · ${cartSummary.total.toFixed(2)}
          </button>
        </div>
      )}
    </ModalDialog>
  );
}
