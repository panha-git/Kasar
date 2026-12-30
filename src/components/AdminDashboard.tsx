"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/context/StoreContext";
import type { Order, OrderStatus, Product } from "@/types/store";
import styles from "./AdminDashboard.module.css";

const NAV = ["Overview", "Orders", "Products", "Categories", "Inventory", "Customers", "Sellers", "Stores", "Promotions", "Payments", "Reviews", "Reports", "Notifications", "Settings"] as const;
type Section = (typeof NAV)[number];
type Editable = Pick<Product, "title" | "base" | "category_id" | "store_id" | "photo" | "featured">;
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { confirmed: "packed", packed: "shipped", shipped: "delivered" };
const NEXT_LABEL: Partial<Record<OrderStatus, string>> = { confirmed: "Mark packed", packed: "Mark shipped", shipped: "Mark delivered" };

export function AdminDashboard() {
  const { products, orders, stores, categories, restockProduct, updateOrderStatus, cancelOrder, addProduct, updateProduct, archiveProduct, pushToast, openProduct } = useStore();
  const [section, setSection] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<Editable>({ title: "", base: 0, category_id: categories[0]?.id ?? "", store_id: stores[0]?.id ?? "", photo: "", featured: false });
  const [restock, setRestock] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<Order | null>(null);
  const q = query.trim().toLowerCase();
  const activeProducts = products.filter((p) => !p.archived);
  const pending = orders.filter((o) => ["confirmed", "packed", "shipped"].includes(o.status));
  const lowStock = activeProducts.filter((p) => p.stock <= 8);
  const gross = orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0);
  const filteredOrders = orders.filter((o) => (status === "all" || o.status === status) && `${o.id} ${o.shipping.fullName} ${o.shipping.email}`.toLowerCase().includes(q));
  const filteredProducts = products.filter((p) => {
    const store = stores.find((s) => s.id === p.store_id)?.name ?? "";
    const matchesAvailability = availability === "all" || (availability === "archived" ? Boolean(p.archived) : !p.archived && (availability === "in-stock" ? p.stock > 0 : availability === "out-of-stock" ? p.stock <= 0 : true));
    return `${p.title} ${p.sku} ${store}`.toLowerCase().includes(q) && (category === "all" || p.category_id === category) && matchesAvailability;
  });
  const pagedProducts = filteredProducts.slice((page - 1) * 8, page * 8);
  const activity = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const salesBars = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date(); day.setDate(day.getDate() - (6 - index));
    const key = day.toISOString().slice(0, 10);
    return { label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(day), amount: orders.filter((order) => order.createdAt.slice(0, 10) === key && order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0) };
  }), [orders]);
  const maxSales = Math.max(1, ...salesBars.map((bar) => bar.amount));

  function go(next: Section) { setSection(next); setQuery(""); setPage(1); setSelected([]); }
  function beginCreate() { setForm({ title: "", base: 0, category_id: categories[0]?.id ?? "", store_id: stores[0]?.id ?? "", photo: "/photos/products/furn_armchair.jpg", featured: false }); setCreating(true); }
  function beginEdit(product: Product) { setEditing(product); setForm({ title: product.title, base: product.base, category_id: product.category_id, store_id: product.store_id, photo: product.photo, featured: product.featured }); }
  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !Number.isFinite(form.base) || form.base < 0) { pushToast("Enter a product name and a valid price.", "warn"); return; }
    if (editing) { if (updateProduct(editing.id, form)) { setEditing(null); } }
    else {
      const categoryRecord = categories.find((item) => item.id === form.category_id);
      const created = addProduct({ ...form, sku: `ADM-${Date.now().toString().slice(-5)}`, material: "Marketplace listing", desc: "Product details to be completed by the seller.", sizeLabel: "Option", sizes: [["Standard", 0]], colors: [["Default", "#9B8D7A", "#F2EEE8"]], stock: 0, icon: categoryRecord?.icon ?? "i-bag" });
      if (created) setCreating(false);
    }
  }
  function restockProductByAmount(product: Product) {
    const amount = Number(restock[product.id] ?? "5");
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 10000) { pushToast("Restock amount must be a whole number from 1 to 10,000.", "warn"); return; }
    restockProduct(product.id, amount);
  }

  return <main className={styles.shell}>
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.brand}>KASAR <span>ADMIN</span></Link>
      <p className={styles.sideCaption}>Marketplace operations</p>
      <nav aria-label="Admin navigation">{NAV.map((item) => <button key={item} type="button" aria-current={section === item ? "page" : undefined} onClick={() => go(item)}><span aria-hidden="true">{item === "Overview" ? "◫" : item === "Orders" ? "▤" : item === "Products" ? "◇" : "·"}</span>{item}</button>)}</nav>
      <Link href="/" className={styles.backLink}>← Back to marketplace</Link>
    </aside>
    <section className={styles.content}>
      <header className={styles.header}><div><p className={styles.eyebrow}>CONTROL CENTER / {section.toUpperCase()}</p><h1>{section}</h1></div><div className={styles.user}><span className={styles.liveDot} /> Development preview <span className={styles.avatar}>A</span></div></header>
      <div className={styles.notice}><strong>Local demo data.</strong> Changes are saved in this browser only. This route is disabled in production and is not an authenticated admin portal.</div>

      {section === "Overview" && <>
        <div className={styles.metrics}>
          {[{ label: "Order value", value: money(gross), note: "Excludes cancelled orders", target: "Orders" as Section }, { label: "Total orders", value: orders.length, note: `${pending.length} need fulfillment`, target: "Orders" as Section }, { label: "Active products", value: activeProducts.length, note: `${products.filter((p) => p.archived).length} archived`, target: "Products" as Section }, { label: "Low stock", value: lowStock.length, note: "8 or fewer units", target: "Inventory" as Section }].map((item) => <button key={item.label} type="button" className={styles.metric} onClick={() => go(item.target)}><span>{item.label}</span><strong>{item.value}</strong><small>{item.note} →</small></button>)}
        </div>
        <div className={styles.overviewGrid}><section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>LAST 7 DAYS</p><h2>Sales overview</h2></div><span className={styles.sampleTag}>From current orders</span></div><div className={styles.chart} role="img" aria-label="Order value by day over the last seven days">{salesBars.map((bar) => <div className={styles.chartCol} key={bar.label}><span className={styles.chartValue}>{bar.amount ? money(bar.amount) : "—"}</span><div className={styles.chartTrack}><i style={{ height: `${Math.max(bar.amount ? 10 : 2, bar.amount / maxSales * 100)}%` }} /></div><small>{bar.label}</small></div>)}</div></section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>LIVE QUEUE</p><h2>Order status</h2></div></div><div className={styles.statusList}>{(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map((item) => <button type="button" key={item} onClick={() => { setStatus(item); go("Orders"); setStatus(item); }}><span>{item}</span><strong>{orders.filter((order) => order.status === item).length}</strong></button>)}</div></section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>RECENT</p><h2>Activity</h2></div><button className={styles.textButton} onClick={() => go("Orders")} type="button">All orders →</button></div>{activity.length ? <div className={styles.activity}>{activity.map((order) => <button type="button" key={order.id} onClick={() => setDetail(order)}><span className={styles.activityIcon}>↗</span><span><strong>{order.id}</strong><small>{order.shipping.fullName} · {new Date(order.createdAt).toLocaleDateString()}</small></span><b>{money(order.total)}</b></button>)}</div> : <p className={styles.empty}>No order activity yet.</p>}</section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>SHORTCUTS</p><h2>Quick actions</h2></div></div><div className={styles.quickActions}><button type="button" onClick={beginCreate}>＋ Add product</button><button type="button" onClick={() => go("Orders")}>Review orders</button><button type="button" onClick={() => go("Inventory")}>Check inventory</button></div></section>
        </div>
      </>}

      {(section === "Products" || section === "Inventory" || section === "Categories") && <section className={styles.panel}>
        <div className={styles.panelHead}><div><p className={styles.eyebrow}>{section === "Inventory" ? "STOCK CONTROL" : section === "Categories" ? "CATALOG ORGANIZATION" : "CATALOG"}</p><h2>{section === "Inventory" ? "Inventory" : section === "Categories" ? "Products by category" : "Product catalog"}</h2></div><button className={styles.primary} onClick={beginCreate} type="button">＋ Add product</button></div>
        <div className={styles.filters}><label className={styles.searchLabel}>Search products<input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Name, SKU, or seller" /></label><label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.name_en}</option>)}</select></label><label>Availability<select value={availability} onChange={(event) => { setAvailability(event.target.value); setPage(1); }}><option value="all">All products</option><option value="active">Active</option><option value="archived">Archived</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select></label><button className={styles.secondary} type="button" onClick={() => { setQuery(""); setCategory("all"); setAvailability("all"); }}>Clear</button></div>
        {selected.length > 0 && <div className={styles.bulkBar}><span>{selected.length} selected</span><button type="button" onClick={() => { selected.forEach((id) => archiveProduct(id, true)); setSelected([]); }}>Archive selected</button><button type="button" onClick={() => setSelected([])}>Clear selection</button></div>}
        <div className={styles.tableScroll}><table><caption>{filteredProducts.length} products</caption><thead><tr><th><input type="checkbox" aria-label="Select all visible products" checked={pagedProducts.length > 0 && pagedProducts.every((product) => selected.includes(product.id))} onChange={(event) => setSelected(event.target.checked ? [...new Set([...selected, ...pagedProducts.map((p) => p.id)])] : selected.filter((id) => !pagedProducts.some((p) => p.id === id)))} /></th><th>Product</th><th>Category</th><th>Seller</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>{pagedProducts.map((product) => <tr key={product.id}><td><input type="checkbox" aria-label={`Select ${product.title}`} checked={selected.includes(product.id)} onChange={(event) => setSelected(event.target.checked ? [...selected, product.id] : selected.filter((id) => id !== product.id))} /></td><td><button className={styles.productName} type="button" onClick={() => openProduct(product.id)}>{product.title}</button><small>{product.sku}</small></td><td>{categories.find((item) => item.id === product.category_id)?.name_en ?? "Uncategorized"}</td><td>{stores.find((item) => item.id === product.store_id)?.name ?? "Unknown"}</td><td>{money(product.base)}</td><td><strong className={product.stock <= 8 ? styles.stockLow : ""}>{product.stock}</strong>{section === "Inventory" && <div className={styles.restock}><input aria-label={`Restock quantity for ${product.title}`} value={restock[product.id] ?? "5"} onChange={(event) => setRestock({ ...restock, [product.id]: event.target.value })} inputMode="numeric" /><button type="button" onClick={() => restockProductByAmount(product)}>Add</button></div>}</td><td><span className={product.archived ? styles.archived : styles.active}>{product.archived ? "Archived" : product.stock ? "Active" : "Out of stock"}</span></td><td><div className={styles.rowActions}><button type="button" onClick={() => beginEdit(product)}>Edit</button>{product.archived ? <button type="button" onClick={() => archiveProduct(product.id, false)}>Restore</button> : <button type="button" onClick={() => { if (window.confirm(`Archive “${product.title}”?`)) archiveProduct(product.id, true); }}>Archive</button>}</div></td></tr>)}{!pagedProducts.length && <tr><td colSpan={8} className={styles.empty}>No matching products.</td></tr>}</tbody></table></div>
        <div className={styles.pagination}><span>Showing {filteredProducts.length ? (page - 1) * 8 + 1 : 0}–{Math.min(page * 8, filteredProducts.length)} of {filteredProducts.length}</span><div><button disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">Previous</button><span>Page {page} of {Math.max(1, Math.ceil(filteredProducts.length / 8))}</span><button disabled={page * 8 >= filteredProducts.length} onClick={() => setPage(page + 1)} type="button">Next</button></div></div>
      </section>}

      {section === "Orders" && <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>FULFILLMENT</p><h2>Orders <small className={styles.count}>{filteredOrders.length}</small></h2></div></div><div className={styles.filters}><label className={styles.searchLabel}>Search orders<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Order ID, customer, or email" /></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | "all")}><option value="all">All statuses</option>{(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map((item) => <option key={item}>{item}</option>)}</select></label><button className={styles.secondary} onClick={() => { setQuery(""); setStatus("all"); }} type="button">Clear filters</button></div><div className={styles.tableScroll}><table><caption>Orders</caption><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><button className={styles.productName} type="button" onClick={() => setDetail(order)}>{order.id}</button></td><td>{order.shipping.fullName}<small>{order.shipping.email}</small></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td><td>{money(order.total)}</td><td><span className={`${styles.status} ${styles[`status_${order.status}`]}`}>{order.status}</span></td><td><div className={styles.rowActions}><button type="button" onClick={() => setDetail(order)}>View</button>{NEXT[order.status] && <button type="button" onClick={() => updateOrderStatus(order.id, NEXT[order.status]!)}>{NEXT_LABEL[order.status]}</button>}{["confirmed", "packed"].includes(order.status) && <button type="button" onClick={() => { if (window.confirm(`Cancel ${order.id} and restore its inventory?`)) cancelOrder(order.id); }}>Cancel</button>}</div></td></tr>)}{!filteredOrders.length && <tr><td colSpan={7} className={styles.empty}>No matching orders.</td></tr>}</tbody></table></div></section>}

      {!["Overview", "Products", "Inventory", "Categories", "Orders"].includes(section) && <section className={styles.panel}><p className={styles.eyebrow}>PROTOTYPE AREA</p><h2>{section} management</h2><p className={styles.prototypeCopy}>This area is a preview only. KASAR does not have a server backend or verified admin sessions, so changes to {section.toLowerCase()} cannot be performed here.</p>{section === "Stores" && <div className={styles.tableScroll}><table><caption>Store directory · read only</caption><thead><tr><th>Store</th><th>City</th><th>Listings</th><th>Verification</th></tr></thead><tbody>{stores.map((store) => <tr key={store.id}><td>{store.name}<small>{store.handle}</small></td><td>{store.city}</td><td>{products.filter((product) => product.store_id === store.id && !product.archived).length}</td><td>{store.verified ? "Verified" : "Unverified · prototype"}</td></tr>)}</tbody></table></div>}{section !== "Stores" && <div className={styles.prototypeGrid}><div><span>Current data source</span><strong>Browser demo state</strong></div><div><span>Server operation</span><strong>Not connected</strong></div><div><span>Available action</span><strong>Read only preview</strong></div></div>}</section>}
    </section>

    {(editing || creating) && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setEditing(null); setCreating(false); } }}><section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="product-form-title"><button className={styles.modalClose} aria-label="Close" type="button" onClick={() => { setEditing(null); setCreating(false); }}>×</button><p className={styles.eyebrow}>{editing ? "EDIT LISTING" : "NEW LISTING"}</p><h2 id="product-form-title">{editing ? "Product details" : "Add a product"}</h2><form onSubmit={saveProduct} className={styles.productForm}><label>Product name<input required maxLength={100} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><label>Price (USD)<input type="number" required min="0" step="0.01" value={form.base} onChange={(event) => setForm({ ...form, base: Number(event.target.value) })} /></label><label>Category<select value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></label><label>Seller<select value={form.store_id} onChange={(event) => setForm({ ...form, store_id: event.target.value })}>{stores.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className={styles.fullField}>Image path<input value={form.photo} onChange={(event) => setForm({ ...form, photo: event.target.value })} placeholder="/photos/products/example.jpg" /></label><label className={styles.checkField}><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Feature this listing</label><p className={styles.formHint}>{editing ? "Variant and inventory details remain unchanged." : "New listings start with zero inventory and a basic default variant."}</p><div className={styles.modalActions}><button className={styles.secondary} type="button" onClick={() => { setEditing(null); setCreating(false); }}>Cancel</button><button className={styles.primary} type="submit">{editing ? "Save changes" : "Create listing"}</button></div></form></section></div>}

    {detail && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}><section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="order-detail-title"><button className={styles.modalClose} aria-label="Close" type="button" onClick={() => setDetail(null)}>×</button><p className={styles.eyebrow}>ORDER DETAILS</p><h2 id="order-detail-title">{detail.id}</h2><p className={styles.detailSummary}>{detail.shipping.fullName} · {detail.shipping.phone}<br />{detail.shipping.street}, {detail.shipping.city}</p><div className={styles.orderItems}>{detail.items.map((item, index) => <div key={`${item.productId}-${index}`}><span>{item.title}<small>{item.sizeLabel} · {item.colorName} × {item.qty}</small></span><strong>{money(item.unitPrice * item.qty)}</strong></div>)}</div><div className={styles.detailTotal}><span>Total · {detail.status}</span><strong>{money(detail.total)}</strong></div><div className={styles.modalActions}><button className={styles.secondary} type="button" onClick={() => setDetail(null)}>Close</button>{NEXT[detail.status] && <button className={styles.primary} type="button" onClick={() => { updateOrderStatus(detail.id, NEXT[detail.status]!); setDetail({ ...detail, status: NEXT[detail.status]! }); }}>{NEXT_LABEL[detail.status]}</button>}</div></section></div>}
  </main>;
}
