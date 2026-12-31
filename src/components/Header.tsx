"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";
import { getSearchSuggestions } from "@/lib/search";

/**
 * White single-row navbar above the hero:
 * KASAR logo | typo-tolerant smart search bar with live suggestions | Categories, Liked, Cart
 */
export function Header() {
  const {
    categories,
    products,
    search,
    setSearch,
    cartSummary,
    wishlist,
    setCartOpen,
    user,
  } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const formRef = useRef<HTMLFormElement>(null);

  const suggestions = useMemo(
    () => getSearchSuggestions(search, categories, products, 3, 5),
    [search, categories, products]
  );

  const flatItems = useMemo(() => {
    const list: { kind: "category" | "product"; id: string; href: string }[] = [];
    for (const c of suggestions.categories) {
      list.push({ kind: "category", id: c.id, href: `/category/${c.id}` });
    }
    for (const p of suggestions.products) {
      list.push({ kind: "product", id: p.id, href: `/product/${p.id}` });
    }
    return list;
  }, [suggestions]);

  const showDropdown = focused && search.trim().length > 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && flatItems[activeIndex]) {
      const target = flatItems[activeIndex];
      setFocused(false);
      setActiveIndex(-1);
      if (target.kind === "category") setSearch("");
      router.push(target.href);
      return;
    }
    setFocused(false);
    setActiveIndex(-1);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || flatItems.length === 0) {
      if (e.key === "Escape") {
        setFocused(false);
        setActiveIndex(-1);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      setFocused(false);
      setActiveIndex(-1);
    }
  };

  const handleCategoriesClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setSearch("");
    setFocused(false);
    if (pathname === "/") {
      e.preventDefault();
      document
        .getElementById("categories")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="topbar-white">
      <div className="wrap topbar-one-row">
        <Link
          href="/"
          className="brand-btn"
          onClick={() => {
            setSearch("");
            setFocused(false);
          }}
          aria-label="KASAR homepage"
        >
          <KesarLogo size="md" />
        </Link>

        <form
          ref={formRef}
          className="topbar-search"
          role="search"
          onSubmit={handleSearchSubmit}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setFocused(false);
              setActiveIndex(-1);
            }
          }}
        >
          <input
            type="search"
            role="combobox"
            className="topbar-search-input"
            value={search}
            onFocus={() => setFocused(true)}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              setSearch(e.target.value);
              setFocused(true);
              setActiveIndex(-1);
            }}
            placeholder="Search products or categories..."
            aria-label="Search products and categories"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="kesar-search-suggestions"
          />
          {search ? (
            <button
              type="button"
              className="topbar-search-clear"
              onClick={() => {
                setSearch("");
                setActiveIndex(-1);
              }}
              aria-label="Clear search"
            >
              <UiIcon name="close" size={13} />
            </button>
          ) : (
            <button
              type="submit"
              className="topbar-search-icon-btn"
              aria-label="Submit search"
            >
              <UiIcon name="search" size={16} />
            </button>
          )}

          {showDropdown && (
            <div
              id="kesar-search-suggestions"
              className="search-suggest-panel"
              role="listbox"
              aria-label="Search suggestions"
            >
              {suggestions.usedFuzzy &&
                (suggestions.categories.length > 0 ||
                  suggestions.products.length > 0) && (
                  <div className="search-suggest-fuzzy-note">
                    Showing close matches for &ldquo;{search.trim()}&rdquo;
                  </div>
                )}

              {suggestions.categories.length === 0 &&
              suggestions.products.length === 0 ? (
                <div className="search-suggest-empty">
                  No matches for &ldquo;{search.trim()}&rdquo;. Try armchair,
                  suitcase, headphones, sneakers, handbag, or books.
                </div>
              ) : (
                <>
                  {suggestions.categories.length > 0 && (
                    <div className="search-suggest-group">
                      <div className="search-suggest-heading">Categories</div>
                      {suggestions.categories.map((cat, idx) => (
                        <Link
                          key={cat.id}
                          href={`/category/${cat.id}`}
                          role="option"
                          aria-selected={activeIndex === idx}
                          className={`search-suggest-cat-row ${
                            activeIndex === idx ? "is-active" : ""
                          }`}
                          onClick={() => {
                            setSearch("");
                            setFocused(false);
                          }}
                        >
                          <span className="search-suggest-cat-thumb">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={cat.image} alt="" />
                          </span>
                          <span className="search-suggest-cat-name">
                            {cat.name_en}
                          </span>
                          <span className="search-suggest-cat-hint">
                            Browse category
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {suggestions.products.length > 0 && (
                    <div className="search-suggest-group">
                      <div className="search-suggest-heading">Products</div>
                      {suggestions.products.map((p, idx) => {
                        const flatIdx = suggestions.categories.length + idx;
                        return (
                          <Link
                            key={p.id}
                            href={`/product/${p.id}`}
                            role="option"
                            aria-selected={activeIndex === flatIdx}
                            className={`search-suggest-prod-row ${
                              activeIndex === flatIdx ? "is-active" : ""
                            }`}
                            onClick={() => setFocused(false)}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.photo}
                              alt=""
                              className="search-suggest-prod-thumb"
                            />
                            <div className="search-suggest-prod-meta">
                              <span className="search-suggest-prod-title">
                                {p.title}
                              </span>
                              <span className="search-suggest-prod-sub">
                                {p.categoryName}
                              </span>
                            </div>
                            <span className="search-suggest-prod-price">
                              ${p.base}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </form>

        <nav className="topbar-links" aria-label="Primary navigation">
          <Link
            href="/#categories"
            className="topbar-nav-btn"
            aria-current={pathname.startsWith("/category/") ? "page" : undefined}
            onClick={handleCategoriesClick}
          >
            <span>Categories</span>
          </Link>

          <Link
            href="/liked"
            className="topbar-nav-btn"
            aria-current={pathname === "/liked" ? "page" : undefined}
            aria-label={`Liked (${wishlist.length} items)`}
          >
            <UiIcon name="heart" size={17} filled={wishlist.length > 0} />
            <span>Liked</span>
            {wishlist.length > 0 && (
              <span className="topbar-pill-count">{wishlist.length}</span>
            )}
          </Link>

          <button
            type="button"
            className="topbar-nav-btn"
            onClick={() => setCartOpen(true)}
            aria-label={`Cart (${cartSummary.itemCount} items)`}
          >
            <UiIcon name="bag" size={17} />
            <span>Cart</span>
            {cartSummary.itemCount > 0 && (
              <span className="topbar-pill-count">{cartSummary.itemCount}</span>
            )}
          </button>

          <span className="topbar-divider" aria-hidden="true" />

          <Link
            href="/signin"
            className="topbar-nav-btn"
            aria-current={pathname === "/signin" ? "page" : undefined}
            aria-label={
              user.role !== "guest"
                ? `Account: ${user.name}`
                : "Login as buyer"
            }
          >
            <UiIcon name="user" size={16} />
            <span>
              {user.role !== "guest" ? user.name.split(" ")[0] : "Login"}
            </span>
          </Link>

          <Link
            href={user.role === "seller" ? "/seller" : "/sell"}
            className="topbar-nav-btn topbar-sell-btn"
            aria-current={
              pathname === "/seller" || pathname === "/sell" ? "page" : undefined
            }
            aria-label={
              user.role === "seller"
                ? "Open Seller Studio"
                : "Register to become a seller"
            }
          >
            <UiIcon name="store" size={16} />
            <span>Sell</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
