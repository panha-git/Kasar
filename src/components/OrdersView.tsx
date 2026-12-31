"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductArtwork, UiIcon } from "@/components/Icons";
import type { OrderStatus } from "@/types/store";

const STATUS_STEPS: OrderStatus[] = ["confirmed", "packed", "shipped", "delivered"];

function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "delivered":
      return "pill-ok";
    case "shipped":
      return "pill-info";
    case "packed":
      return "pill-sun";
    case "cancelled":
      return "pill-err";
    default:
      return "pill-soft";
  }
}

export function OrdersView() {
  const {
    orders,
    reorderOrder,
    cancelOrder,
  } = useStore();

  return (
    <section aria-label="Order history and shipment tracking" style={{ marginTop: 20 }}>
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "1.55rem" }}>
            Your Orders ({orders.length})
          </h1>
          <p className="section-sub">
            {process.env.NODE_ENV === "development"
              ? "Local demo order previews. These are not customer purchases or live shipments."
              : "Your order history will appear when KASAR connects accounts and order services."}
          </p>
        </div>
        <Link href="/" className="btn btn-outline btn-sm">
          Back to Catalog
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="surface-card" style={{ textAlign: "center", padding: "48px 20px" }}>
          <h2 style={{ margin: "0 0 8px", fontSize: "1.1rem", fontWeight: 800 }}>
            {process.env.NODE_ENV === "development" ? "No demo order previews" : "Order history is not connected yet"}
          </h2>
          <p style={{ margin: "0 0 18px", color: "var(--mute)", fontSize: "0.9rem" }}>
            {process.env.NODE_ENV === "development"
              ? "A local preview order appears here after you save a demo checkout."
              : "Connect an authenticated account and order service to view your purchases."}
          </p>
          <Link href="/" className="btn btn-plum">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {orders.map((order) => {
            const stepIndex = STATUS_STEPS.indexOf(order.status);
            const canCancel =
              order.status === "confirmed" || order.status === "packed";

            return (
              <article key={order.id} className="surface-card">
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <strong style={{ fontSize: "1.05rem", fontFamily: "var(--font-mono)" }}>
                        {order.id}
                      </strong>
                      <span
                        className={`pill-badge ${statusBadgeClass(order.status)}`}
                        style={{ textTransform: "capitalize" }}
                      >
                        {order.status}
                      </span>
                      <span className="pill-badge pill-soft">Demo preview</span>
                      {order.promoCode && (
                        <span className="pill-badge pill-ok">
                          Promo: {order.promoCode}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--mute)", marginTop: 3 }}>
                      Placed {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}{" "}
                      · {order.paymentSummary} · Ship to {order.shipping.city},{" "}
                      {order.shipping.country}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1.15rem", marginRight: 6 }}>
                      ${order.total.toFixed(2)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => reorderOrder(order.id)}
                    >
                      Reorder
                    </button>
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => cancelOrder(order.id)}
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>

                {/* Tracking Timeline */}
                {order.status !== "cancelled" && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 8,
                      marginTop: 14,
                      marginBottom: 16,
                    }}
                  >
                    {STATUS_STEPS.map((st, idx) => {
                      const done = idx <= stepIndex;
                      return (
                        <div
                          key={st}
                          style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            background: done ? "var(--plum-soft)" : "var(--card-2)",
                            border: done
                              ? "1px solid var(--plum)"
                              : "1px solid var(--line)",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                            fontSize: "0.78rem",
                            fontWeight: done ? 700 : 500,
                            color: done ? "var(--ink)" : "var(--mute)",
                            textTransform: "capitalize",
                          }}
                        >
                          <span
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: "50%",
                              background: done ? "var(--plum)" : "var(--line)",
                              color: "#FFFFFF",
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            {done ? <UiIcon name="check" size={11} /> : idx + 1}
                          </span>
                          <span>{st}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Order Items */}
                <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}_${item.sku}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: 10,
                        borderRadius: 12,
                        background: "var(--card-2)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <Link
                          href={`/product/${item.productId}`}
                          style={{
                            width: 52,
                            height: 52,
                            borderRadius: 10,
                            background: item.colorBg,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                          aria-label={`View ${item.title}`}
                        >
                          <ProductArtwork
                            icon={item.icon}
                            colorHex={item.colorHex}
                            isBottle={item.isBottle}
                            sku={item.sku.slice(0, 3)}
                            size={40}
                          />
                        </Link>
                        <div>
                          <Link
                            href={`/product/${item.productId}`}
                            className="card-title-btn"
                            style={{ fontSize: "0.9rem", textDecoration: "none" }}
                          >
                            {item.title}
                          </Link>
                          <div style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
                            {item.sizeLabel} · {item.colorName} · Qty {item.qty} ·{" "}
                            <span style={{ fontFamily: "var(--font-mono)" }}>
                              {item.sku}
                            </span>
                          </div>
                        </div>
                      </div>
                      <strong>${(item.unitPrice * item.qty).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
