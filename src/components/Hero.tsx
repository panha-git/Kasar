"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { FREE_SHIPPING_THRESHOLD } from "@/data/catalog";
import { UiIcon } from "@/components/Icons";

export function Hero() {
  const {
    products,
    stores,
    categories,
    setOnlyFeatured,
    setSelectedCategory,
    setSelectedStore,
    setActiveTab,
  } = useStore();

  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const featuredCount = products.filter((p) => p.featured).length;

  return (
    <section className="hero" aria-label="Featured marketplace showcase">
      <div style={{ flex: "1 1 420px", position: "relative", zIndex: 1 }}>
        <div className="hero-eyebrow">
          <UiIcon name="sparkle" size={14} />
          <span>Autumn / Winter Edit · Code KESAR10</span>
        </div>
        <h1>Everyday objects crafted with quiet precision.</h1>
        <p>
          Explore {products.length} curated essentials from {stores.length} independent
          studios across apparel, footwear, horology, botanical skincare, and living.
        </p>
        <div className="hero-cta-row">
          <button
            type="button"
            className="btn btn-sun"
            onClick={() => {
              setSelectedCategory(null);
              setSelectedStore(null);
              setOnlyFeatured(true);
              const el = document.getElementById("catalog-section");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Shop Featured ({featuredCount})
          </button>
          <Link
            href="/product/p_vanta"
            className="btn btn-ghost-light"
            style={{ textDecoration: "none" }}
          >
            Inspect VANTA Bottle
          </Link>
          <button
            type="button"
            className="btn btn-ghost-light"
            onClick={() => setActiveTab("stores")}
          >
            Browse {stores.length} Stores
          </button>
        </div>
      </div>

      <aside className="hero-stats" aria-label="Marketplace live stats">
        <div className="hero-stat-row">
          <span>Curated Catalog</span>
          <b>{products.length} items</b>
        </div>
        <div className="hero-stat-row">
          <span>Departments</span>
          <b>{categories.length} categories</b>
        </div>
        <div className="hero-stat-row">
          <span>Live Inventory</span>
          <b>{totalUnits} units ready</b>
        </div>
        <div className="hero-stat-row">
          <span>Free Shipping</span>
          <b>Orders ${FREE_SHIPPING_THRESHOLD}+</b>
        </div>
        <div
          style={{
            marginTop: 4,
            paddingTop: 8,
            borderTop: "1px solid rgba(255,255,255,0.16)",
            fontSize: "0.78rem",
            color: "#dce8e3",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <UiIcon name="shield" size={14} />
          <span>Verified studios · 30-day returns</span>
        </div>
      </aside>
    </section>
  );
}
