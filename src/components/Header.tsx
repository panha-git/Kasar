"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";

/**
 * Two-row, balanced Kesar marketplace navbar:
 * - Row 1: Kesar logo, wide search bar with saffron Search button,
 *          Sign in, Liked (icon + count), Cart (icon + count).
 * - Row 2: Women, Men, Shoes & Bags, Accessories, Beauty, Home & Living.
 */
export function Header() {
  const { categories, search, setSearch, cartSummary, wishlist, setCartOpen, user } =
    useStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <header className="topbar">
      {/* Row 1: Brand + Wide Search with Search Button + Sign in / Liked / Cart */}
      <div className="topbar-row-1">
        <div className="wrap topbar-main">
          <Link
            href="/"
            className="brand-btn"
            onClick={() => setSearch("")}
            aria-label="Kesar homepage"
          >
            <KesarLogo size="md" />
          </Link>

          <form
            className="nav-search-form"
            role="search"
            onSubmit={handleSearchSubmit}
          >
            <div className="nav-search-field">
              <span className="search-icon" aria-hidden="true">
                <UiIcon name="search" size={16} />
              </span>
              <input
                type="search"
                className="search-input nav-search-input"
                value={search}
                onChange={(e) => {
                  const next = e.target.value;
                  setSearch(next);
                  if (next.trim() && pathname !== "/") {
                    router.push("/");
                  }
                }}
                placeholder="Search dresses, sneakers, beauty, home goods..."
                aria-label="Search products and categories"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <UiIcon name="close" size={12} />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-sun nav-search-submit">
              Search
            </button>
          </form>

          <div className="nav-actions" aria-label="Account and shopping">
            <Link
              href={user.role === "seller" ? "/seller" : "/signin"}
              className="nav-action-link"
              aria-current={
                pathname === "/signin" || pathname === "/seller" ? "page" : undefined
              }
            >
              <UiIcon name={user.role === "seller" ? "store" : "user"} size={17} />
              <span>
                {user.role === "seller"
                  ? "Seller"
                  : user.role === "guest" || user.name === "Buyer"
                    ? "Sign in"
                    : user.name.split(" ")[0]}
              </span>
            </Link>

            <Link
              href="/liked"
              className="nav-action-link"
              aria-current={pathname === "/liked" ? "page" : undefined}
              aria-label={`Liked (${wishlist.length} items)`}
            >
              <UiIcon name="heart" size={17} filled={wishlist.length > 0} />
              <span className="nav-action-text">Liked</span>
              <span className="nav-badge">{wishlist.length}</span>
            </Link>

            <button
              type="button"
              className="nav-action-link nav-cart-action"
              onClick={() => setCartOpen(true)}
              aria-label={`Cart (${cartSummary.itemCount} items)`}
            >
              <UiIcon name="bag" size={17} />
              <span className="nav-action-text">Cart</span>
              <span className="nav-badge nav-badge-sun">
                {cartSummary.itemCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Six category links */}
      <nav className="topbar-row-2" aria-label="Categories">
        <div className="wrap nav-cat-row">
          {categories.map((cat) => {
            const href = `/category/${cat.id}`;
            const active = pathname === href;
            return (
              <Link
                key={cat.id}
                href={href}
                className="nav-cat-link"
                aria-current={active ? "page" : undefined}
                onClick={() => setSearch("")}
              >
                {cat.name_en}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
