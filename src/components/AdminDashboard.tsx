"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import type { OrderStatus } from "@/types/store";
import styles from "./AdminDashboard.module.css";

type Section = "Overview" | "Orders" | "Products" | "Stores";
const sections: Section[] = ["Overview", "Orders", "Products", "Stores"];
const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  confirmed: "packed",
  packed: "shipped",
  shipped: "delivered",
};
const statusActions: Partial<Record<OrderStatus, string>> = {
  confirmed: "Mark packed",
  packed: "Mark shipped",
  shipped: "Mark delivered",
};
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export function AdminDashboard() {
  const { products, orders, stores, categories, restockProduct, updateOrderStatus } = useStore();
  const [section, setSection] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const q = query.trim().toLowerCase();
  const pending = orders.filter(o => o.status === "confirmed" || o.status === "packed" || o.status === "shipped");
  const low = products.filter(p => p.stock <= 8);
  const filteredOrders = orders.filter(o => (status === "all" || o.status === status) && o.id.toLowerCase().includes(q));
  const filteredProducts = products.filter(p => (p.title + " " + p.sku).toLowerCase().includes(q));
  const filteredStores = stores.filter(s => (s.name + " " + s.city).toLowerCase().includes(q));
  function navigate(next: Section) {
    setSection(next);
    setQuery("");
    setStatus("all");
  }

  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>KASAR <span>ADMIN</span></div>
        <p>Marketplace operations</p>
        <nav aria-label="Admin navigation">
          {sections.map(item => (
            <button key={item} type="button" aria-current={section === item ? "page" : undefined} onClick={() => navigate(item)}>{item}</button>
          ))}
        </nav>
        <Link href="/">← Back to marketplace</Link>
      </aside>
      <section className={styles.content}>
        <header className={styles.header}>
          <div><p className={styles.eyebrow}>CONTROL CENTER</p><h1>{section}</h1></div>
          <span className={styles.badge}>Development preview</span>
        </header>
        <p className={styles.notice}>Demo data in this browser only. Not an authenticated admin portal. No live payments, users or seller approvals.</p>
        {section === "Overview" ? (
          <>
            <div className={styles.metrics}>
              {[
                { label: "Order value (not cancelled)", value: money(orders.filter(o => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0)), target: "Orders" },
                { label: "Open orders", value: pending.length, target: "Orders" },
                { label: "Catalog products", value: products.length, target: "Products" },
                { label: "Low stock (≤8)", value: low.length, target: "Products" },
              ].map(metric => <button key={metric.label} type="button" onClick={() => navigate(metric.target as Section)} className={styles.metric}><span>{metric.label}</span><strong>{metric.value}</strong><small>View {metric.target.toLowerCase()} →</small></button>)}
            </div>
            <div className={styles.panel}>
              <h2>Operations queue</h2>
              <p>{pending.length} orders need fulfillment. {low.length} products have low inventory.</p>
              <div className={styles.actions}><button onClick={() => navigate("Orders")} type="button">Review orders</button><button onClick={() => navigate("Products")} type="button">Manage inventory</button></div>
            </div>
          </>
        ) : (
          <div className={styles.panel}>
            <div className={styles.filters}>
              <label>Search {section.toLowerCase()}<input value={query} onChange={e => setQuery(e.target.value)} placeholder={section === "Orders" ? "Order ID" : section === "Products" ? "Product or SKU" : "Store or city"} /></label>
              {section === "Orders" && <label>Status<select value={status} onChange={e => setStatus(e.target.value as OrderStatus | "all")}><option value="all">All statuses</option>{(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map(s => <option key={s} value={s}>{s}</option>)}</select></label>}
              <button type="button" onClick={() => { setQuery(""); setStatus("all"); }}>Clear filters</button>
            </div>
            <div className={styles.tableScroll}>
              {section === "Orders" && <table><caption>Orders ({filteredOrders.length})</caption><thead><tr><th scope="col">Order</th><th scope="col">Total</th><th scope="col">Status</th><th scope="col">Action</th></tr></thead><tbody>{filteredOrders.map(o => { const next = nextStatus[o.status]; return <tr key={o.id}><td>{o.id}</td><td>{money(o.total)}</td><td>{o.status}</td><td>{next ? <button type="button" onClick={() => updateOrderStatus(o.id, next)}>{statusActions[o.status]}</button> : "Complete"}</td></tr>; })}{!filteredOrders.length && <tr><td colSpan={4}>No matching orders.</td></tr>}</tbody></table>}
              {section === "Products" && <table><caption>Products ({filteredProducts.length})</caption><thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Action</th></tr></thead><tbody>{filteredProducts.map(p => <tr key={p.id}><td><Link href={`/product/${p.id}`}>{p.title}</Link><small>{p.sku}</small></td><td>{categories.find(c => c.id === p.category_id)?.name_en ?? "Unknown"}</td><td>{money(p.base)}</td><td>{p.stock}{p.stock <= 8 ? " · Low" : ""}</td><td><button type="button" disabled={!Object.keys(p.variantStock).length} onClick={() => restockProduct(p.id, 5)}>+5 units</button></td></tr>)}{!filteredProducts.length && <tr><td colSpan={5}>No matching products.</td></tr>}</tbody></table>}
              {section === "Stores" && <table><caption>Stores ({filteredStores.length})</caption><thead><tr><th scope="col">Store</th><th scope="col">City</th><th scope="col">Listings</th><th scope="col">Verification (demo)</th></tr></thead><tbody>{filteredStores.map(s => <tr key={s.id}><td>{s.name}</td><td>{s.city}</td><td>{products.filter(p => p.store_id === s.id).length}</td><td>{s.verified ? "Verified" : "Unverified"}</td></tr>)}{!filteredStores.length && <tr><td colSpan={4}>No matching stores.</td></tr>}</tbody></table>}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
