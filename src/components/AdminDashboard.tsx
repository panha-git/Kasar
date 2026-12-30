"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useStore } from "@/context/StoreContext";
import type { Order, OrderStatus, Product } from "@/types/store";
import styles from "./AdminDashboard.module.css";

const NAV = [
  ["Overview", "/admin"], ["Orders", "/admin/orders"], ["Products", "/admin/products"],
  ["Categories", "/admin/categories"], ["Inventory", "/admin/inventory"], ["Customers", "/admin/customers"],
  ["Sellers", "/admin/sellers"], ["Stores", "/admin/stores"], ["Promotions", "/admin/promotions"],
  ["Payments", "/admin/payments"], ["Reviews", "/admin/reviews"], ["Reports", "/admin/reports"],
  ["Notifications", "/admin/notifications"], ["Settings", "/admin/settings"], ["Demo data", "/admin/demo-data"],
] as const;
type Section = (typeof NAV)[number][0];
type FormState = { title: string; sku: string; base: string; categoryId: string; storeId: string; photo: string; description: string; featured: boolean; published: boolean; sizeLabels: string; colorNames: string };
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { confirmed: "packed", packed: "shipped", shipped: "delivered" };
const NEXT_LABEL: Partial<Record<OrderStatus, string>> = { confirmed: "Mark packed", packed: "Mark shipped", shipped: "Mark delivered" };
const COLOR_SWATCHES = [["#9B8D7A", "#F2EEE8"], ["#33483F", "#E8EEE9"], ["#796276", "#F0EAF0"], ["#A96D51", "#F5EBE5"]] as const;

export function AdminDashboard() {
  const { isHydrated, products, allProducts, orders, stores, categories, restockProduct, updateOrderStatus, cancelOrder, addProduct, updateProduct, archiveProduct, setProductPublished, addDemoProducts, clearDemoProducts, pushToast } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const section: Section = NAV.find((item) => item[1] === pathname)?.[0] ?? "Overview";
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [restock, setRestock] = useState<Record<string, string>>({});
  const [detail, setDetail] = useState<Order | null>(null);
  const [confirmDemoClear, setConfirmDemoClear] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [demoResult, setDemoResult] = useState("");
  const demoActionRunning = useRef(false);
  const [form, setForm] = useState<FormState>({ title: "", sku: "", base: "0", categoryId: categories[0]?.id ?? "", storeId: stores[0]?.id ?? "", photo: "", description: "", featured: false, published: true, sizeLabels: "Standard", colorNames: "Default" });
  const q = query.trim().toLowerCase();
  const visibleProducts = allProducts.filter((product) => !product.archived && product.published);
  const demoProducts = allProducts.filter((product) => product.dataOrigin === "demo");
  const realProducts = allProducts.filter((product) => product.dataOrigin === "real");
  const pending = orders.filter((order) => ["confirmed", "packed", "shipped"].includes(order.status));
  const lowStock = visibleProducts.filter((product) => product.stock > 0 && product.stock <= 8);
  const outOfStock = visibleProducts.filter((product) => product.stock <= 0);
  const gross = orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0);
  const filteredOrders = orders.filter((order) => (status === "all" || order.status === status) && `${order.id} ${order.shipping.fullName} ${order.shipping.email}`.toLowerCase().includes(q));
  const filteredProducts = allProducts.filter((product) => {
    const storeName = stores.find((store) => store.id === product.store_id)?.name ?? "";
    const matchesAvailability = availability === "all" || (availability === "archived" ? Boolean(product.archived) : !product.archived && (availability === "in-stock" ? product.stock > 0 : availability === "out-of-stock" ? product.stock <= 0 : true));
    return `${product.title} ${product.sku} ${storeName}`.toLowerCase().includes(q) && (category === "all" || product.category_id === category) && matchesAvailability;
  });
  const pagedProducts = filteredProducts.slice((page - 1) * 8, page * 8);
  const activity = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const salesBars = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date(); day.setDate(day.getDate() - (6 - index));
    const key = day.toISOString().slice(0, 10);
    return { label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(day), amount: orders.filter((order) => order.createdAt.slice(0, 10) === key && order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0) };
  }), [orders]);
  const maxSales = Math.max(1, ...salesBars.map((bar) => bar.amount));

  function go(next: Section) { router.push(NAV.find((item) => item[0] === next)?.[1] ?? "/admin"); setQuery(""); setPage(1); setSelected([]); }
  function openNewProduct() {
    setForm({ title: "", sku: `KSR-${Date.now().toString().slice(-5)}`, base: "0", categoryId: categories[0]?.id ?? "", storeId: stores[0]?.id ?? "", photo: "/photos/products/furn_armchair.jpg", description: "", featured: false, published: true, sizeLabels: "Standard", colorNames: "Default" });
    setCreating(true);
  }
  function openProductEditor(product: Product) {
    setEditing(product);
    setForm({ title: product.title, sku: product.sku, base: String(product.base), categoryId: product.category_id, storeId: product.store_id, photo: product.photo, description: product.desc, featured: product.featured, published: product.published, sizeLabels: product.sizes.map(([label]) => label).join(", "), colorNames: product.colors.map(([name]) => name).join(", ") });
  }
  function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title.trim();
    const sku = form.sku.trim();
    const base = Number(form.base);
    const sizeLabels = [...new Set(form.sizeLabels.split(",").map((label) => label.trim()).filter(Boolean))];
    const colorNames = [...new Set(form.colorNames.split(",").map((name) => name.trim()).filter(Boolean))];
    if (!title || !sku || !Number.isFinite(base) || base < 0 || !sizeLabels.length || !colorNames.length) {
      pushToast("Enter a name, SKU, valid price, and at least one size and color.", "warn");
      return;
    }
    const sizes = sizeLabels.map((label) => [label, editing?.sizes.find(([oldLabel]) => oldLabel === label)?.[1] ?? 0] as [string, number]);
    const colors = colorNames.map((name, index) => editing?.colors.find(([oldName]) => oldName === name) ?? [name, COLOR_SWATCHES[index % COLOR_SWATCHES.length][0], COLOR_SWATCHES[index % COLOR_SWATCHES.length][1]] as [string, string, string]);
    const common = { title, sku, base, category_id: form.categoryId, store_id: form.storeId, photo: form.photo, desc: form.description, featured: form.featured, published: form.published, sizes, colors };
    if (editing) {
      if (updateProduct(editing.id, common)) setEditing(null);
      else pushToast("Product details could not be saved. Check the category, seller, and variants.", "warn");
      return;
    }
    const categoryRecord = categories.find((item) => item.id === form.categoryId);
    const created = addProduct({ ...common, material: "Marketplace listing", sizeLabel: "Option", stock: 0, icon: categoryRecord?.icon ?? "i-bag" });
    if (created) setCreating(false);
  }
  function restockProductByAmount(product: Product) {
    const amount = Number(restock[product.id] ?? "5");
    if (!Number.isSafeInteger(amount) || amount < 1 || amount > 10000) { pushToast("Restock amount must be a whole number from 1 to 10,000.", "warn"); return; }
    restockProduct(product.id, amount);
  }
  function handleAddDemoProducts() {
    if (demoActionRunning.current || demoBusy) return;
    demoActionRunning.current = true;
    setDemoBusy(true);
    window.setTimeout(() => {
      const result = addDemoProducts();
      const message = `Added ${result.inserted} demo products; skipped ${result.skipped} existing seed${result.skipped === 1 ? "" : "s"}.`;
      setDemoResult(message); pushToast(message, result.inserted ? "ok" : "info");
      setDemoBusy(false); demoActionRunning.current = false;
    }, 0);
  }
  function handleClearDemoProducts() {
    const result = clearDemoProducts();
    const message = `Removed ${result.removed} demo product${result.removed === 1 ? "" : "s"}. Order snapshots and non-demo products were preserved.`;
    setDemoResult(message); pushToast(message, "info"); setConfirmDemoClear(false);
  }

  return <main className={styles.shell}>
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.brand}>KASAR <span>ADMIN</span></Link>
      <p className={styles.sideCaption}>Marketplace operations</p>
      <nav aria-label="Admin navigation">{NAV.map(([label, href]) => <Link key={href} href={href} aria-current={section === label ? "page" : undefined}><span aria-hidden="true">{label === "Overview" ? "◫" : label === "Orders" ? "▤" : label === "Products" ? "◇" : "·"}</span>{label}</Link>)}</nav>
      <Link href="/" className={styles.backLink}>← Back to marketplace</Link>
    </aside>
    <section className={styles.content}>
      <header className={styles.header}><div><p className={styles.eyebrow}>CONTROL CENTER / {section.toUpperCase()}</p><h1>{section}</h1></div><div className={styles.user}><span className={styles.liveDot} /> Development preview <span className={styles.avatar}>A</span></div></header>
      <div className={styles.notice}><strong>Local demo data.</strong> Changes are saved in this browser only. This route is disabled in production and is not an authenticated admin portal.</div>

      {section === "Overview" && <>
        <div className={styles.metrics}>{[
          ["Products", allProducts.length, "All catalog records", "Products"],
          ["Non-seed products", realProducts.length, "Origin marked real", "Products"],
          ["Demo products", demoProducts.length, "Development seeds", "Demo data"],
          ["Orders", orders.length, "Local preview records", "Orders"],
          ["Pending", pending.length, "Need fulfillment", "Orders"],
          ["Delivered", orders.filter((order) => order.status === "delivered").length, "Current local records", "Orders"],
          ["Cancelled", orders.filter((order) => order.status === "cancelled").length, "Current local records", "Orders"],
          ["Store profiles", stores.length, "Not seller accounts", "Stores"],
          ["Low stock", lowStock.length, "1–8 units", "Inventory"],
          ["Out of stock", outOfStock.length, "0 available", "Inventory"],
          ["Order value · demo", money(gross), "Not real revenue", "Orders"],
        ].map(([label, value, note, target]) => <button key={String(label)} type="button" className={styles.metric} onClick={() => go(target as Section)}><span>{label}</span><strong>{value}</strong><small>{note} →</small></button>)}</div>
        <div className={styles.overviewGrid}><section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>LAST 7 DAYS</p><h2>Order value · demo</h2></div><span className={styles.sampleTag}>From local preview records</span></div><div className={styles.chart} role="img" aria-label="Demo order value by day over the last seven days">{salesBars.map((bar) => <div className={styles.chartCol} key={bar.label}><span className={styles.chartValue}>{bar.amount ? money(bar.amount) : "—"}</span><div className={styles.chartTrack}><i style={{ height: `${Math.max(bar.amount ? 10 : 2, bar.amount / maxSales * 100)}%` }} /></div><small>{bar.label}</small></div>)}</div></section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>CURRENT QUEUE</p><h2>Order status</h2></div></div><div className={styles.statusList}>{(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map((item) => <button type="button" key={item} onClick={() => { setStatus(item); go("Orders"); }}><span>{item}</span><strong>{orders.filter((order) => order.status === item).length}</strong></button>)}</div></section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>RECENT</p><h2>Activity</h2></div><button className={styles.textButton} onClick={() => go("Orders")} type="button">All orders →</button></div>{activity.length ? <div className={styles.activity}>{activity.map((order) => <button type="button" key={order.id} onClick={() => setDetail(order)}><span className={styles.activityIcon}>↗</span><span><strong>{order.id}</strong><small>{order.shipping.fullName} · {new Date(order.createdAt).toLocaleDateString()}</small></span><b>{money(order.total)}</b></button>)}</div> : <p className={styles.empty}>No order activity yet.</p>}</section>
          <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>SHORTCUTS</p><h2>Quick actions</h2></div></div><div className={styles.quickActions}><button type="button" onClick={openNewProduct}>＋ Add product</button><button type="button" onClick={() => go("Orders")}>Review orders</button><button type="button" onClick={() => go("Inventory")}>Check inventory</button><button type="button" onClick={() => go("Demo data")}>Manage demo data</button></div></section>
        </div>
      </>}

      {["Products", "Inventory", "Categories"].includes(section) && <section className={styles.panel}>
        <div className={styles.panelHead}><div><p className={styles.eyebrow}>{section === "Inventory" ? "STOCK CONTROL" : section === "Categories" ? "CATALOG ORGANIZATION" : "CATALOG"}</p><h2>{section === "Inventory" ? "Inventory" : section === "Categories" ? "Products by category" : "Product catalog"}</h2></div><button className={styles.primary} onClick={openNewProduct} type="button">＋ Add product</button></div>
        <div className={styles.filters}><label className={styles.searchLabel}>Search products<input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Name, SKU, or seller" /></label><label>Category<select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }}><option value="all">All categories</option>{categories.map((item) => <option value={item.id} key={item.id}>{item.name_en}</option>)}</select></label><label>Availability<select value={availability} onChange={(event) => { setAvailability(event.target.value); setPage(1); }}><option value="all">All products</option><option value="active">Active</option><option value="archived">Archived</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option></select></label><button className={styles.secondary} type="button" onClick={() => { setQuery(""); setCategory("all"); setAvailability("all"); }}>Clear</button></div>
        {selected.length > 0 && <div className={styles.bulkBar}><span>{selected.length} selected</span><button type="button" onClick={() => { if (window.confirm(`Archive ${selected.length} selected products?`)) { selected.forEach((id) => archiveProduct(id, true)); setSelected([]); } }}>Archive selected</button><button type="button" onClick={() => setSelected([])}>Clear selection</button></div>}
        <div className={styles.tableScroll}><table><caption>{filteredProducts.length} products</caption><thead><tr><th><input type="checkbox" aria-label="Select all visible products" checked={pagedProducts.length > 0 && pagedProducts.every((product) => selected.includes(product.id))} onChange={(event) => setSelected(event.target.checked ? [...new Set([...selected, ...pagedProducts.map((product) => product.id)])] : selected.filter((id) => !pagedProducts.some((product) => product.id === id)))} /></th><th>Product</th><th>Category</th><th>Seller</th><th>Price</th><th>Stock</th><th>Origin / status</th><th>Actions</th></tr></thead><tbody>{pagedProducts.map((product) => <tr key={product.id}><td><input type="checkbox" aria-label={`Select ${product.title}`} checked={selected.includes(product.id)} onChange={(event) => setSelected(event.target.checked ? [...selected, product.id] : selected.filter((id) => id !== product.id))} /></td><td><Link className={styles.productName} href={`/product/${product.id}`}>{product.title}</Link><small>{product.sku}</small></td><td>{categories.find((item) => item.id === product.category_id)?.name_en ?? "Uncategorized"}</td><td>{stores.find((item) => item.id === product.store_id)?.name ?? "Unknown"}</td><td>{money(product.base)}</td><td><strong className={product.stock <= 8 ? styles.stockLow : ""}>{product.stock}</strong>{section === "Inventory" && <div className={styles.restock}><input aria-label={`Restock quantity for ${product.title}`} value={restock[product.id] ?? "5"} onChange={(event) => setRestock({ ...restock, [product.id]: event.target.value })} inputMode="numeric" /><button type="button" onClick={() => restockProductByAmount(product)}>Add</button></div>}</td><td><span className={product.dataOrigin === "demo" ? styles.archived : styles.active}>{product.dataOrigin}</span><small>{product.archived ? "Archived" : product.published ? "Published" : "Unpublished"}</small></td><td><div className={styles.rowActions}><button type="button" onClick={() => openProductEditor(product)}>Edit</button><button type="button" onClick={() => setProductPublished(product.id, !product.published)}>{product.published ? "Unpublish" : "Publish"}</button>{product.archived ? <button type="button" onClick={() => archiveProduct(product.id, false)}>Restore</button> : <button type="button" onClick={() => { if (window.confirm(`Archive “${product.title}”?`)) archiveProduct(product.id, true); }}>Archive</button>}</div></td></tr>)}{!pagedProducts.length && <tr><td colSpan={8} className={styles.empty}>No matching products. The storefront shows an empty state when there are no published products.</td></tr>}</tbody></table></div>
        <div className={styles.pagination}><span>Showing {filteredProducts.length ? (page - 1) * 8 + 1 : 0}–{Math.min(page * 8, filteredProducts.length)} of {filteredProducts.length}</span><div><button disabled={page <= 1} onClick={() => setPage(page - 1)} type="button">Previous</button><span>Page {page} of {Math.max(1, Math.ceil(filteredProducts.length / 8))}</span><button disabled={page * 8 >= filteredProducts.length} onClick={() => setPage(page + 1)} type="button">Next</button></div></div>
      </section>}

      {section === "Orders" && <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>FULFILLMENT</p><h2>Orders <small className={styles.count}>{filteredOrders.length}</small></h2></div></div><div className={styles.filters}><label className={styles.searchLabel}>Search orders<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Order ID, customer, or email" /></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | "all")}><option value="all">All statuses</option>{(["confirmed", "packed", "shipped", "delivered", "cancelled"] as const).map((item) => <option key={item}>{item}</option>)}</select></label><button className={styles.secondary} onClick={() => { setQuery(""); setStatus("all"); }} type="button">Clear filters</button></div><div className={styles.tableScroll}><table><caption>Orders</caption><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Items</th><th>Value · preview</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><button className={styles.productName} type="button" onClick={() => setDetail(order)}>{order.id}</button><small>{order.dataOrigin ?? "local"}</small></td><td>{order.shipping.fullName}<small>{order.shipping.email}</small></td><td>{new Date(order.createdAt).toLocaleDateString()}</td><td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td><td>{money(order.total)}</td><td><span className={`${styles.status} ${styles[`status_${order.status}`]}`}>{order.status}</span></td><td><div className={styles.rowActions}><button type="button" onClick={() => setDetail(order)}>View</button>{NEXT[order.status] && <button type="button" onClick={() => updateOrderStatus(order.id, NEXT[order.status]!)}>{NEXT_LABEL[order.status]}</button>}{["confirmed", "packed"].includes(order.status) && <button type="button" onClick={() => { if (window.confirm(`Cancel ${order.id} and restore its inventory?`)) cancelOrder(order.id); }}>Cancel</button>}</div></td></tr>)}{!filteredOrders.length && <tr><td colSpan={7} className={styles.empty}>No order records. Real order history requires the backend.</td></tr>}</tbody></table></div></section>}

      {section === "Demo data" && <section className={styles.panel}><div className={styles.panelHead}><div><p className={styles.eyebrow}>DEVELOPMENT ONLY</p><h2>Demo product management</h2></div><span className={styles.sampleTag}>{demoProducts.length} seeded records</span></div><p className={styles.prototypeCopy}>Only products explicitly marked with demo origin and stable seed keys are affected. Existing non-demo products remain untouched. Historical order snapshots remain available after clearing seeds.</p><div className={styles.demoNotice}>This tool works only in development. Production starts without seeded products or local demo orders. Backend demo operations must use server authorization and audit logs.</div>{!isHydrated && <p className={styles.demoResult} role="status">Loading saved catalog…</p>}<div className={styles.quickActions}><button className={styles.primary} type="button" disabled={!isHydrated || demoBusy} onClick={handleAddDemoProducts}>{demoBusy ? "Adding demo products…" : "Add demo products"}</button><button className={styles.secondary} type="button" disabled={!isHydrated || !demoProducts.length} onClick={() => setConfirmDemoClear(true)}>Clear all demo products</button></div>{demoResult && <p className={styles.demoResult} role="status">{demoResult}</p>}<div className={styles.demoCounts}><div><span>Demo products</span><strong>{demoProducts.length}</strong></div><div><span>Non-demo products preserved</span><strong>{realProducts.length}</strong></div><div><span>Clear also removes their active references from carts, wishlists, comparisons, and recent views.</span><strong>Orders stay intact</strong></div></div>{!demoProducts.length && <p className={styles.empty}>No demo products are loaded. Add them again when you need sample catalog data.</p>}</section>}

      {!(["Overview", "Products", "Inventory", "Categories", "Orders", "Demo data"] as Section[]).includes(section) && <section className={styles.panel}><p className={styles.eyebrow}>PROTOTYPE AREA</p><h2>{section} management</h2><p className={styles.prototypeCopy}>This area is a preview only. KASAR does not have a server backend or verified admin sessions, so changes to {section.toLowerCase()} cannot be performed here.</p>{section === "Stores" && <div className={styles.tableScroll}><table><caption>Store directory · read only</caption><thead><tr><th>Store</th><th>City</th><th>Listings</th><th>Verification</th></tr></thead><tbody>{stores.map((store) => <tr key={store.id}><td>{store.name}<small>{store.handle}</small></td><td>{store.city}</td><td>{products.filter((product) => product.store_id === store.id).length}</td><td>{store.verified ? "Verified" : "Unverified · prototype"}</td></tr>)}</tbody></table></div>}<div className={styles.prototypeGrid}><div><span>Current data source</span><strong>Browser demo state</strong></div><div><span>Server operation</span><strong>Not connected</strong></div><div><span>Available action</span><strong>Read only preview</strong></div></div></section>}
    </section>

    {(editing || creating) && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { setEditing(null); setCreating(false); } }}><section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="product-form-title"><button className={styles.modalClose} aria-label="Close product editor" type="button" onClick={() => { setEditing(null); setCreating(false); }}>×</button><p className={styles.eyebrow}>{editing ? "EDIT LISTING" : "NEW LISTING"}</p><h2 id="product-form-title">{editing ? "Product details" : "Add a product"}</h2><form onSubmit={saveProduct} className={styles.productForm}>
      <label>Product name<input required maxLength={100} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><label>SKU<input required maxLength={40} value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} /></label><label>Price (USD)<input type="number" required min="0" step="0.01" value={form.base} onChange={(event) => setForm({ ...form, base: event.target.value })} /></label><label>Category<select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name_en}</option>)}</select></label><label>Seller<select value={form.storeId} onChange={(event) => setForm({ ...form, storeId: event.target.value })}>{stores.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className={styles.fullField}>Image path<input value={form.photo} onChange={(event) => setForm({ ...form, photo: event.target.value })} placeholder="/photos/products/example.jpg" /></label><label className={styles.fullField}>Description<textarea value={form.description} maxLength={1200} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label><label className={styles.fullField}>Size options, comma separated<input value={form.sizeLabels} onChange={(event) => setForm({ ...form, sizeLabels: event.target.value })} /></label><label className={styles.fullField}>Color variants, comma separated<input value={form.colorNames} onChange={(event) => setForm({ ...form, colorNames: event.target.value })} /></label><label className={styles.checkField}><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured</label><label className={styles.checkField}><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label><p className={styles.formHint}>Inventory is preserved for matching size/color variants. New variants start at zero stock. New product stock can be added in Inventory.</p><div className={styles.modalActions}><button className={styles.secondary} type="button" onClick={() => { setEditing(null); setCreating(false); }}>Cancel</button><button className={styles.primary} type="submit">{editing ? "Save changes" : "Create product"}</button></div></form></section></div>}

    {confirmDemoClear && <div className={styles.modalBackdrop} role="presentation"><section className={styles.modal} role="alertdialog" aria-modal="true" aria-labelledby="clear-demo-title"><p className={styles.eyebrow}>CONFIRM DEMO CLEANUP</p><h2 id="clear-demo-title">Clear {demoProducts.length} demo products?</h2><p className={styles.prototypeCopy}>This removes only records marked demo. Non-demo products, customers, seller/store profiles, payments, and historical order snapshots are preserved. Active cart, wishlist, comparison, and recent-view references to removed products are cleaned up.</p><div className={styles.modalActions}><button className={styles.secondary} type="button" onClick={() => setConfirmDemoClear(false)}>Keep demo products</button><button className={styles.primary} type="button" onClick={handleClearDemoProducts}>Clear demo products</button></div></section></div>}

    {detail && <div className={styles.modalBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}><section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="order-detail-title"><button className={styles.modalClose} aria-label="Close order details" type="button" onClick={() => setDetail(null)}>×</button><p className={styles.eyebrow}>ORDER DETAILS · LOCAL PREVIEW</p><h2 id="order-detail-title">{detail.id}</h2><p className={styles.detailSummary}>{detail.shipping.fullName} · {detail.shipping.phone}<br />{detail.shipping.street}, {detail.shipping.city}</p><div className={styles.orderItems}>{detail.items.map((item, index) => <div key={`${item.productId}-${index}`}><span>{item.title}<small>{item.sizeLabel} · {item.colorName} × {item.qty}</small></span><strong>{money(item.unitPrice * item.qty)}</strong></div>)}</div><div className={styles.detailTotal}><span>Total · {detail.status}</span><strong>{money(detail.total)}</strong></div><div className={styles.modalActions}><button className={styles.secondary} type="button" onClick={() => setDetail(null)}>Close</button>{NEXT[detail.status] && <button className={styles.primary} type="button" onClick={() => { updateOrderStatus(detail.id, NEXT[detail.status]!); setDetail({ ...detail, status: NEXT[detail.status]! }); }}>{NEXT_LABEL[detail.status]}</button>}</div></section></div>}
  </main>;
}
