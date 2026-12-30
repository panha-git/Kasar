"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import type { CategoryIcon, OrderStatus } from "@/types/store";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  confirmed: "packed",
  packed: "shipped",
  shipped: "delivered",
};

export function SellerStudioView() {
  const {
    products,
    orders,
    categories,
    stores,
    updateOrderStatus,
    restockProduct,
    addProduct,
    setActiveTab,
  } = useStore();
  const router = useRouter();

  const [panel, setPanel] = useState<"orders" | "inventory" | "create">("orders");

  // Create Product Form state
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "cat_furniture");
  const [storeId, setStoreId] = useState(stores[0]?.id ?? "st_vanta");
  const [basePrice, setBasePrice] = useState("48");
  const [stock, setStock] = useState("15");
  const [sku, setSku] = useState("KSR");
  const [material, setMaterial] = useState("Recycled brushed stainless steel & organic finish");
  const [desc, setDesc] = useState("");
  const [sizeLabel, setSizeLabel] = useState("Size");
  const [icon, setIcon] = useState<CategoryIcon>("i-bottle");
  const [colorName, setColorName] = useState("Forest Green");
  const [colorHex, setColorHex] = useState("#0F3D34");

  const activeRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const openOrders = orders.filter(
    (o) => o.status !== "delivered" && o.status !== "cancelled"
  ).length;
  const lowStockProducts = products.filter((p) => p.stock <= 8);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    const created = addProduct({
      store_id: storeId,
      category_id: categoryId,
      title: title.trim(),
      photo: "/photos/products/furn_armchair.jpg",
      icon,
      isBottle: icon === "i-bottle",
      featured: true,
      base: Math.max(1, Number(basePrice) || 40),
      sku: sku.trim().toUpperCase().slice(0, 4) || "KSR",
      material: material.trim() || "Curated studio material",
      desc: desc.trim(),
      sizeLabel: sizeLabel.trim() || "Size",
      sizes: [
        ["Standard", 0],
        ["Large", 12],
      ],
      colors: [
        [colorName.trim() || "Forest Green", colorHex, "#e9f0ec"],
        ["Saffron Gold", "#FFC533", "#f5f3eb"],
        ["Matte Obsidian", "#1C2422", "#eef2ef"],
      ],
      stock: Math.max(1, Number(stock) || 10),
    });

    if (!created) return;

    setTitle("");
    setDesc("");
    setActiveTab("shop");
    router.push(`/product/${created.id}`);
  };

  return (
    <section aria-label="Seller Studio dashboard" style={{ marginTop: 20 }}>
      <div className="section-head" style={{ marginTop: 8 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: "1.55rem" }}>
            Seller Studio
          </h1>
          <p className="section-sub">
            Local preview only. Seller accounts, fulfillment, and product publishing need connected backend services.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="chip"
            aria-pressed={panel === "orders"}
            onClick={() => setPanel("orders")}
          >
            Fulfillment ({orders.length})
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={panel === "inventory"}
            onClick={() => setPanel("inventory")}
          >
            Inventory ({products.length})
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={panel === "create"}
            onClick={() => setPanel("create")}
          >
            + Publish Product
          </button>
        </div>
      </div>

      {/* Local preview KPI Row */}
      <div className="kpi-grid" style={{ marginBottom: 18 }}>
        <div className="kpi-card">
          <div className="kpi-label">Order value · preview</div>
          <div className="kpi-value">${activeRevenue.toFixed(2)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Demo orders to fulfill</div>
          <div className="kpi-value">{openOrders}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Visible preview products</div>
          <div className="kpi-value">{products.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Low Stock Alerts (&le; 8)</div>
          <div
            className="kpi-value"
            style={{ color: lowStockProducts.length > 0 ? "var(--warn)" : "var(--ok)" }}
          >
            {lowStockProducts.length}
          </div>
        </div>
      </div>

      {panel === "orders" && (
        <div className="surface-card">
          <h2 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>
            Order Fulfillment Queue
          </h2>
          {orders.length === 0 ? (
            <p style={{ margin: 0, color: "var(--mute)", fontSize: "0.9rem" }}>
              No local preview orders are available.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {orders.map((order) => {
                const next = NEXT_STATUS[order.status];
                return (
                  <div
                    key={order.id}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: 12,
                      borderRadius: 12,
                      border: "1px solid var(--line)",
                      background: "var(--card-2)",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <strong style={{ fontFamily: "var(--font-mono)" }}>
                          {order.id}
                        </strong>
                        <span
                          className={`pill-badge ${
                            order.status === "delivered"
                              ? "pill-ok"
                              : order.status === "cancelled"
                                ? "pill-err"
                                : "pill-info"
                          }`}
                          style={{ textTransform: "capitalize" }}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--mute)", marginTop: 2 }}>
                        {order.shipping.fullName} · {order.items.length} line item(s) · $
                        {order.total.toFixed(2)}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      {next ? (
                        <button
                          type="button"
                          className="btn btn-plum btn-sm"
                          onClick={() => updateOrderStatus(order.id, next)}
                        >
                          <UiIcon name="truck" size={14} />
                          <span style={{ textTransform: "capitalize" }}>
                            Mark as {next}
                          </span>
                        </button>
                      ) : (
                        <span style={{ fontSize: "0.8rem", color: "var(--mute)" }}>
                          Complete
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {panel === "inventory" && (
        <div className="surface-card">
          <h2 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>
            Live Inventory & Quick Restock
          </h2>
          <div style={{ display: "grid", gap: 8 }}>
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid var(--line)",
                  background: "var(--card-2)",
                }}
              >
                <div>
                  <Link
                    href={`/product/${p.id}`}
                    className="card-title-btn"
                    style={{ fontSize: "0.9rem", textDecoration: "none" }}
                  >
                    {p.title}
                  </Link>
                  <div style={{ fontSize: "0.78rem", color: "var(--mute)" }}>
                    SKU: {p.sku} · Base ${p.base}
                    {p.rating !== null ? ` · ★ ${p.rating.toFixed(1)}` : " · No ratings yet"}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    className={`pill-badge ${
                      p.stock === 0
                        ? "pill-err"
                        : p.stock <= 8
                          ? "pill-warn"
                          : "pill-ok"
                    }`}
                  >
                    {p.stock} in stock
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => restockProduct(p.id, 5)}
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => restockProduct(p.id, 15)}
                  >
                    +15
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {panel === "create" && (
        <form
          onSubmit={handlePublish}
          className="surface-card"
          style={{ display: "grid", gap: 14 }}
        >
          <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
            Publish New Product to Live Storefront
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 12,
            }}
          >
            <div className="field">
              <label htmlFor="sel-title">Product Title</label>
              <input
                id="sel-title"
                className="input"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. VANTA Titanium Travel Tumbler"
              />
            </div>
            <div className="field">
              <label htmlFor="sel-cat">Category</label>
              <select
                id="sel-cat"
                className="input"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sel-store">Partner Store</label>
              <select
                id="sel-store"
                className="input"
                value={storeId}
                onChange={(e) => setStoreId(e.target.value)}
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sel-icon">Silhouette Icon</label>
              <select
                id="sel-icon"
                className="input"
                value={icon}
                onChange={(e) => setIcon(e.target.value as CategoryIcon)}
              >
                <option value="i-bottle">Bottle</option>
                <option value="i-mug">Mug / Vessel</option>
                <option value="i-lamp">Lamp</option>
                <option value="i-dress">Dress</option>
                <option value="i-top">Top / Knit</option>
                <option value="i-coat">Coat / Jacket</option>
                <option value="i-sneaker">Sneaker</option>
                <option value="i-bag">Bag / Tote</option>
                <option value="i-watch">Watch</option>
                <option value="i-serum">Serum</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: 12,
            }}
          >
            <div className="field">
              <label htmlFor="sel-price">Base Price ($)</label>
              <input
                id="sel-price"
                type="number"
                min={1}
                className="input"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sel-stock">Initial Stock</label>
              <input
                id="sel-stock"
                type="number"
                min={1}
                className="input"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sel-sku">SKU Prefix</label>
              <input
                id="sel-sku"
                className="input"
                maxLength={4}
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sel-size-label">Variant Label</label>
              <input
                id="sel-size-label"
                className="input"
                value={sizeLabel}
                onChange={(e) => setSizeLabel(e.target.value)}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 12,
            }}
          >
            <div className="field">
              <label htmlFor="sel-material">Material Spec</label>
              <input
                id="sel-material"
                className="input"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sel-cname">Primary Color Name</label>
              <input
                id="sel-cname"
                className="input"
                value={colorName}
                onChange={(e) => setColorName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sel-chex">Primary Swatch Color</label>
              <input
                id="sel-chex"
                type="color"
                className="input"
                style={{ padding: 4, height: 40 }}
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="sel-desc">Product Description</label>
            <textarea
              id="sel-desc"
              className="input"
              rows={3}
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Describe craft, dimensions, and everyday performance..."
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-sun">
              Publish to Live Catalog
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
