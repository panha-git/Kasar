"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductArtwork, UiIcon } from "@/components/Icons";

export function StoresView() {
  const { stores, products, browseStore } = useStore();

  return (
    <section aria-label="Curated brand storefronts" style={{ marginTop: 20 }}>
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "1.55rem" }}>
            Verified Maker Stores ({stores.length})
          </h1>
          <p className="section-sub">
            Every product on Kesar ships directly from an independent partner studio.
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
          gap: 16,
        }}
      >
        {stores.map((store) => {
          const storeProducts = products.filter((p) => p.store_id === store.id);
          const totalStock = storeProducts.reduce((sum, p) => sum + p.stock, 0);

          return (
            <article
              key={store.id}
              className="surface-card"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800 }}>
                      {store.name}
                    </h2>
                    {store.verified ? (
                      <span className="verified-pill verified-pill-inline">
                        <UiIcon name="verified" size={12} />
                        <span>Verified</span>
                      </span>
                    ) : (
                      <span className="pill-badge pill-soft">Not verified</span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--mute)", marginTop: 2 }}>
                    {store.handle} · {store.city} · {store.responseTime}
                  </div>
                </div>
                {store.rating !== null ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.85rem",
                      fontWeight: 700,
                    }}
                  >
                    <span style={{ color: "var(--sun)" }}>
                      <UiIcon name="star" size={14} filled />
                    </span>
                    {store.rating.toFixed(1)}
                  </span>
                ) : (
                  <span style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
                    No ratings yet
                  </span>
                )}
              </div>

              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--mute)" }}>
                {store.description}
              </p>

              {/* Preview thumbnails */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
                {storeProducts.slice(0, 3).map((prod) => (
                  <Link
                    key={prod.id}
                    href={`/product/${prod.id}`}
                    style={{
                      border: "1px solid var(--line)",
                      borderRadius: 12,
                      padding: 10,
                      background: prod.colors[0][2],
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      textDecoration: "none",
                    }}
                    title={`Inspect ${prod.title}`}
                  >
                    <ProductArtwork
                      icon={prod.icon}
                      colorHex={prod.colors[0][1]}
                      isBottle={prod.isBottle}
                      sku={prod.sku}
                      size={56}
                    />
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        color: "#0F3D34",
                        maxWidth: "100%",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      ${prod.base}
                    </span>
                  </Link>
                ))}
              </div>

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 12,
                  borderTop: "1px solid var(--line)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <span style={{ fontSize: "0.82rem", color: "var(--mute)" }}>
                  <strong style={{ color: "var(--ink)" }}>{storeProducts.length}</strong>{" "}
                  products · {totalStock} units ready
                </span>
                <button
                  type="button"
                  className="btn btn-plum btn-sm"
                  onClick={() => browseStore(store.id)}
                >
                  Shop Storefront
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
