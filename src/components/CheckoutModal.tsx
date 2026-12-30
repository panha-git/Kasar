"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import type { Order, ShippingAddress } from "@/types/store";

function CheckoutContent({ titleId }: { titleId: string }) {
  const {
    setCheckoutOpen,
    cart,
    products,
    cartSummary,
    promoCode,
    user,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submissionLock = useRef(false);

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: user.role === "guest" ? "" : user.name,
    email: user.email,
    phone: "",
    street: "",
    city: user.city || "Phnom Penh",
    postalCode: "",
    country: "Cambodia",
    deliveryMethod: "standard",
  });

  const [paymentMethod, setPaymentMethod] = useState<"card" | "kesar_pay" | "cod">("card");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvc, setCardCvc] = useState("424");

  const expressFee =
    shipping.deliveryMethod === "express" && promoCode !== "FREESHIP" ? 14 : 0;
  const effectiveShipping =
    shipping.deliveryMethod === "express" ? expressFee : cartSummary.shippingCost;
  const effectiveTotal =
    Math.round(
      (Math.max(0, cartSummary.subtotal - cartSummary.discount) +
        effectiveShipping +
        cartSummary.tax) *
        100
    ) / 100;

  const productMap = new Map(products.map((p) => [p.id, p]));

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (process.env.NODE_ENV !== "development") {
      setError("Checkout is unavailable until KESAR connects its order and payment services. Your details were not sent.");
      return;
    }
    if (!shipping.fullName.trim() || !shipping.email.trim() || !shipping.phone.trim() || !shipping.street.trim() || !shipping.city.trim()) {
      setError("Please complete your name, email, phone, street address, and city.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionLock.current) return;
    submissionLock.current = true;
    setSubmitting(true);
    let paymentSummary = "Cash on Delivery";
    if (paymentMethod === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 12) {
        setError("Enter a valid card number (at least 12 digits).");
        submissionLock.current = false;
        setSubmitting(false);
        return;
      }
      paymentSummary = `Card ending in ${digits.slice(-4)}`;
    } else if (paymentMethod === "kesar_pay") {
      paymentSummary = "Kesar Instant Pay";
    }

    const res = placeOrder(shipping, paymentMethod, `Preview only — ${paymentSummary}; not processed`);
    if (!res.ok || !res.order) {
      setError(res.error ?? "Unable to place order.");
      submissionLock.current = false;
      setSubmitting(false);
      return;
    }
    setError(null);
    setConfirmedOrder(res.order);
    setStep(3);
  };

  return (
    <>
      <div className="modal-header">
        <div>
          <h1 id={titleId} className="modal-title">
            {step === 1
              ? "Checkout · 1. Shipping"
              : step === 2
                ? "Checkout · 2. Payment & Review"
                : "Order Confirmed"}
          </h1>
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            {[
              [1, "Shipping"],
              [2, "Payment"],
              [3, "Receipt"],
            ].map(([n, label]) => (
              <span
                key={String(n)}
                className={`pill-badge ${
                  step === n
                    ? "pill-sun"
                    : step > Number(n)
                      ? "pill-ok"
                      : "pill-soft"
                }`}
              >
                {n}. {label}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="close-btn"
          onClick={() => setCheckoutOpen(false)}
          aria-label="Close checkout"
        >
          <UiIcon name="close" size={16} />
        </button>
      </div>

      <div style={{ padding: "20px 22px 24px" }}>
        {error && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: "var(--err-bg)",
              color: "var(--err)",
              fontSize: "0.86rem",
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        {step === 1 && (
          <form
            onSubmit={handleShippingNext}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 12,
              }}
            >
              <div className="field">
                <label htmlFor="chk-name">Full Name</label>
                <input
                  id="chk-name"
                  className="input"
                  required
                  value={shipping.fullName}
                  onChange={(e) =>
                    setShipping({ ...shipping, fullName: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="chk-email">Email</label>
                <input
                  id="chk-email"
                  type="email"
                  className="input"
                  required
                  value={shipping.email}
                  onChange={(e) =>
                    setShipping({ ...shipping, email: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="chk-phone">Phone</label>
                <input
                  id="chk-phone"
                  className="input"
                  required
                  value={shipping.phone}
                  onChange={(e) =>
                    setShipping({ ...shipping, phone: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="chk-country">Country</label>
                <input
                  id="chk-country"
                  className="input"
                  required
                  value={shipping.country}
                  onChange={(e) =>
                    setShipping({ ...shipping, country: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="chk-street">Street Address</label>
              <input
                id="chk-street"
                className="input"
                required
                value={shipping.street}
                onChange={(e) =>
                  setShipping({ ...shipping, street: e.target.value })
                }
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
              }}
            >
              <div className="field">
                <label htmlFor="chk-city">City</label>
                <input
                  id="chk-city"
                  className="input"
                  required
                  value={shipping.city}
                  onChange={(e) =>
                    setShipping({ ...shipping, city: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="chk-zip">Postal Code</label>
                <input
                  id="chk-zip"
                  className="input"
                  required
                  value={shipping.postalCode}
                  onChange={(e) =>
                    setShipping({ ...shipping, postalCode: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--mute)",
                  marginBottom: 8,
                }}
              >
                Delivery Speed
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setShipping({ ...shipping, deliveryMethod: "standard" })
                  }
                  style={{
                    textAlign: "left",
                    padding: 12,
                    borderRadius: 12,
                    border:
                      shipping.deliveryMethod === "standard"
                        ? "2px solid var(--plum)"
                        : "1px solid var(--line)",
                    background:
                      shipping.deliveryMethod === "standard"
                        ? "var(--plum-soft)"
                        : "var(--card-2)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                    <span>Standard Courier</span>
                    <span>
                      {cartSummary.shippingCost === 0
                        ? "FREE"
                        : `$${cartSummary.shippingCost}`}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--mute)", marginTop: 2 }}>
                    3–5 business days · Carbon-neutral tracked
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setShipping({ ...shipping, deliveryMethod: "express" })
                  }
                  style={{
                    textAlign: "left",
                    padding: 12,
                    borderRadius: 12,
                    border:
                      shipping.deliveryMethod === "express"
                        ? "2px solid var(--plum)"
                        : "1px solid var(--line)",
                    background:
                      shipping.deliveryMethod === "express"
                        ? "var(--plum-soft)"
                        : "var(--card-2)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                    <span>Express Air</span>
                    <span>{promoCode === "FREESHIP" ? "FREE" : "$14"}</span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--mute)", marginTop: 2 }}>
                    1–2 business days · Priority dispatch
                  </div>
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 6 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setCheckoutOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-plum">
                Continue to Payment
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form
            onSubmit={handlePlaceOrder}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <p role="note" style={{ margin: 0, padding: "10px 12px", borderRadius: 8, background: "var(--card-2)", color: "var(--mute)", fontSize: "0.78rem" }}>
              Preview only. No payment is processed and no real order is sent to a seller.
            </p>
            <div>
              <div
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--mute)",
                  marginBottom: 8,
                }}
              >
                Payment Method
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {(
                  [
                    ["card", "Credit / Debit Card"],
                    ["kesar_pay", "Kesar Instant Pay"],
                    ["cod", "Cash on Delivery"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className="chip"
                    aria-pressed={paymentMethod === id}
                    onClick={() => setPaymentMethod(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === "card" && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 14,
                  background: "var(--card-2)",
                  border: "1px solid var(--line)",
                  display: "grid",
                  gap: 12,
                }}
              >
                <div className="field">
                  <label htmlFor="chk-card">Card Number (Demo)</label>
                  <input
                    id="chk-card"
                    className="input"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="field">
                    <label htmlFor="chk-exp">Expiry</label>
                    <input
                      id="chk-exp"
                      className="input"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="chk-cvc">CVC</label>
                    <input
                      id="chk-cvc"
                      className="input"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <div
              style={{
                padding: 14,
                borderRadius: 14,
                border: "1px solid var(--line)",
                background: "var(--card-2)",
              }}
            >
              <strong style={{ fontSize: "0.9rem" }}>
                Order Review ({cartSummary.itemCount} items)
              </strong>
              <div style={{ display: "grid", gap: 6, marginTop: 10, fontSize: "0.84rem" }}>
                {cart.map((item) => {
                  const p = productMap.get(item.productId);
                  if (!p) return null;
                  const sizeLabel = p.sizes[item.sizeIndex]?.[0];
                  const colorName = p.colors[item.colorIndex]?.[0];
                  const price = (p.base + (p.sizes[item.sizeIndex]?.[1] ?? 0)) * item.qty;
                  return (
                    <div
                      key={item.key}
                      style={{ display: "flex", justifyContent: "space-between", gap: 8 }}
                    >
                      <span>
                        {item.qty}× {p.title}{" "}
                        <span style={{ color: "var(--mute)" }}>
                          ({sizeLabel}, {colorName})
                        </span>
                      </span>
                      <strong>${price.toFixed(2)}</strong>
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: "1px solid var(--line)",
                  display: "grid",
                  gap: 4,
                  fontSize: "0.84rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--mute)" }}>Ship to</span>
                  <span>
                    {shipping.street}, {shipping.city}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--mute)" }}>Shipping</span>
                  <span>
                    {effectiveShipping === 0
                      ? "FREE"
                      : `$${effectiveShipping.toFixed(2)}`}
                  </span>
                </div>
                {cartSummary.discount > 0 && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      color: "var(--ok)",
                    }}
                  >
                    <span>Discount ({promoCode})</span>
                    <span>-${cartSummary.discount.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--mute)" }}>Tax</span>
                  <span>${cartSummary.tax.toFixed(2)}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "1.04rem",
                    fontWeight: 800,
                    marginTop: 4,
                  }}
                >
                  <span>Preview total · no charge</span>
                  <span>${effectiveTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setStep(1)}
              >
                Back to Shipping
              </button>
              <button type="submit" className="btn btn-sun" disabled={submitting}>
                <UiIcon name="check" size={16} />
                <span>{submitting ? "Saving preview…" : `Save preview order · $${effectiveTotal.toFixed(2)}`}</span>
              </button>
            </div>
          </form>
        )}

        {step === 3 && confirmedOrder && (
          <div style={{ textAlign: "center", padding: "12px 6px" }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: "50%",
                background: "var(--ok-bg)",
                color: "var(--ok)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 12px",
              }}
            >
              <UiIcon name="check" size={28} />
            </div>
            <h2 style={{ margin: "0 0 6px", fontSize: "1.3rem", fontWeight: 800 }}>
              Thank you, {confirmedOrder.shipping.fullName}!
            </h2>
            <p style={{ margin: "0 0 16px", color: "var(--mute)", fontSize: "0.9rem" }}>
              Demo order <strong style={{ color: "var(--ink)" }}>{confirmedOrder.id}</strong>{" "}
              was saved in this browser. No payment was processed and no delivery was scheduled.
            </p>

            <div
              style={{
                textAlign: "left",
                padding: 14,
                borderRadius: 14,
                border: "1px solid var(--line)",
                background: "var(--card-2)",
                marginBottom: 18,
                fontSize: "0.86rem",
                display: "grid",
                gap: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--mute)" }}>Payment</span>
                <strong>{confirmedOrder.paymentSummary}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--mute)" }}>Destination</span>
                <strong>
                  {confirmedOrder.shipping.street}, {confirmedOrder.shipping.city}
                </strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--mute)" }}>Total Charged</span>
                <strong>${confirmedOrder.total.toFixed(2)} · not charged</strong>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
              <Link
                href="/#categories"
                className="btn btn-plum"
                style={{ textDecoration: "none" }}
                onClick={() => setCheckoutOpen(false)}
              >
                Continue Shopping
              </Link>
              <Link
                href="/liked"
                className="btn btn-outline"
                style={{ textDecoration: "none" }}
                onClick={() => setCheckoutOpen(false)}
              >
                View Liked
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export function CheckoutModal() {
  const { checkoutOpen, setCheckoutOpen } = useStore();
  const titleId = useId();

  return (
    <ModalDialog
      open={checkoutOpen}
      onClose={() => setCheckoutOpen(false)}
      labelledBy={titleId}
      variant="modal-md"
    >
      {checkoutOpen ? <CheckoutContent titleId={titleId} /> : null}
    </ModalDialog>
  );
}
