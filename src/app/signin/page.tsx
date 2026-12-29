"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";

const CAMBODIA_CITIES = [
  "Phnom Penh",
  "Siem Reap",
  "Battambang",
  "Kampot",
  "Sihanoukville",
  "Kep",
];

type AuthMode = "signin" | "signup";
type AccountRole = "buyer" | "seller";

function SignInContent() {
  const { user, setUserProfile, chooseRole } = useStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRole: AccountRole =
    searchParams.get("role") === "seller" ? "seller" : "buyer";
  const initialMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "signin";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [role, setRole] = useState<AccountRole>(initialRole);
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [city, setCity] = useState("Phnom Penh");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignedIn = user.role !== "guest";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (mode === "signup" && role === "seller" && !storeName.trim()) {
      setError("Please enter your store or brand name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const displayName =
      mode === "signup"
        ? role === "seller"
          ? storeName.trim()
          : name.trim()
        : role === "seller"
          ? email.split("@")[0].replace(/[._-]/g, " ") || "Kesar Seller"
          : email.split("@")[0].replace(/[._-]/g, " ") || "Kesar Shopper";

    const formattedName = displayName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");

    const initials = formattedName
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    setUserProfile({
      name: formattedName,
      email: email.trim(),
      role,
      avatarInitials: initials || (role === "seller" ? "KS" : "KB"),
      city: mode === "signup" ? city : user.city || "Phnom Penh",
    });

    router.push(role === "seller" ? "/seller" : "/");
  };

  const handleSignOut = () => {
    setUserProfile({
      name: "Guest",
      email: "",
      role: "guest",
      avatarInitials: "G",
      city: "Phnom Penh",
    });
    setName("");
    setStoreName("");
    setEmail("");
    setPassword("");
    setError(null);
  };

  const switchRoleQuick = (next: AccountRole) => {
    chooseRole(next);
    router.push(next === "seller" ? "/seller" : "/");
  };

  const isSeller = role === "seller";

  return (
    <div className="auth-page">
      {/* Clean focused top bar — no search bar, no category row, no footer */}
      <header className="auth-topbar">
        <Link href="/" className="brand-btn" aria-label="Kesar homepage">
          <KesarLogo size="md" />
        </Link>

        <Link href="/" className="auth-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to marketplace</span>
        </Link>
      </header>

      <main className="auth-main">
        <div className="auth-frame">
          {/* Left Deep Green Brand Panel */}
          <aside className="auth-visual-panel" aria-label="Kesar account benefits">
            <div className="auth-visual-badge">
              {isSeller ? "Kesar Seller Studio" : "Kesar Marketplace"}
            </div>

            <h2 className="auth-visual-title">
              {isSeller
                ? "Turn your craft into a thriving Cambodian storefront."
                : "Discover fashion, beauty & home goods made closer to you."}
            </h2>

            <p className="auth-visual-copy">
              {isSeller
                ? "Publish products with sizes and colours, manage stock in real time, and fulfill customer orders from one calm dashboard."
                : "Save your favourites, compare variants before buying, and check out with transparent delivery fees and return policies."}
            </p>

            <ul className="auth-benefits">
              {isSeller ? (
                <>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Instant storefront &amp; product publishing</span>
                  </li>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Live order queue &amp; stock tracking</span>
                  </li>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Switch back to Buyer shopping anytime</span>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Saved Liked items &amp; smart recommendations</span>
                  </li>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Delivery fees &amp; returns shown upfront</span>
                  </li>
                  <li>
                    <span className="auth-benefit-check" aria-hidden="true">
                      <UiIcon name="check" size={13} />
                    </span>
                    <span>Free standard delivery on orders over $75</span>
                  </li>
                </>
              )}
            </ul>

            <p className="auth-visual-note">
              Preview mode · Account details are stored locally in this browser.
            </p>
          </aside>

          {/* Right Form Card */}
          <section className="auth-card" aria-labelledby="auth-heading">
            {isSignedIn ? (
              <div className="auth-signed-in">
                <div className="auth-avatar-lg" aria-hidden="true">
                  {user.avatarInitials}
                </div>
                <span
                  className={`pill-badge ${user.role === "seller" ? "pill-ok" : "pill-sun"}`}
                  style={{ textTransform: "capitalize" }}
                >
                  {user.role} account
                </span>
                <h1 id="auth-heading" className="auth-heading" style={{ marginTop: 10 }}>
                  {user.name}
                </h1>
                <p className="auth-sub">
                  {user.email || "No email saved"} · {user.city}
                </p>

                <div className="auth-signed-actions">
                  <button
                    type="button"
                    className="btn btn-sun auth-submit-btn"
                    onClick={() => switchRoleQuick("buyer")}
                  >
                    <UiIcon name="bag" size={17} />
                    <span>Continue shopping as Buyer</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-plum auth-submit-btn"
                    onClick={() => switchRoleQuick("seller")}
                  >
                    <UiIcon name="store" size={17} />
                    <span>Open Seller Dashboard</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline auth-submit-btn"
                    onClick={handleSignOut}
                  >
                    Sign out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signin"}
                    className={`auth-mode-tab ${mode === "signin" ? "active" : ""}`}
                    onClick={() => {
                      setMode("signin");
                      setError(null);
                    }}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signup"}
                    className={`auth-mode-tab ${mode === "signup" ? "active" : ""}`}
                    onClick={() => {
                      setMode("signup");
                      setError(null);
                    }}
                  >
                    Create account
                  </button>
                </div>

                <div className="auth-header">
                  <h1 id="auth-heading" className="auth-heading">
                    {mode === "signin" ? "Welcome back" : "Join Kesar"}
                  </h1>
                  <p className="auth-sub">
                    {mode === "signin"
                      ? "Choose whether you are signing in as a buyer or seller."
                      : "Start as a normal buyer or create your seller account."}
                  </p>
                </div>

                {/* Role Selection: Normal Buyer vs Become a Seller */}
                <div
                  className="auth-role-grid"
                  role="radiogroup"
                  aria-label="Account type"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === "buyer"}
                    className={`auth-role-option ${role === "buyer" ? "selected-buyer" : ""}`}
                    onClick={() => {
                      setRole("buyer");
                      setError(null);
                    }}
                  >
                    <span className="auth-role-icon auth-role-icon-buyer" aria-hidden="true">
                      <UiIcon name="bag" size={18} />
                    </span>
                    <span className="auth-role-text">
                      <strong>Buyer</strong>
                      <span>{mode === "signin" ? "Normal shopping" : "Shop & save items"}</span>
                    </span>
                    <span className="auth-role-dot" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={role === "seller"}
                    className={`auth-role-option ${role === "seller" ? "selected-seller" : ""}`}
                    onClick={() => {
                      setRole("seller");
                      setError(null);
                    }}
                  >
                    <span className="auth-role-icon auth-role-icon-seller" aria-hidden="true">
                      <UiIcon name="store" size={18} />
                    </span>
                    <span className="auth-role-text">
                      <strong>{mode === "signin" ? "Seller" : "Become a Seller"}</strong>
                      <span>{mode === "signin" ? "Seller Dashboard" : "Open your store"}</span>
                    </span>
                    <span className="auth-role-dot" aria-hidden="true" />
                  </button>
                </div>

                {error && (
                  <div className="auth-error" role="alert">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                  {mode === "signup" && (
                    <div className="field">
                      <label htmlFor="auth-name">Full name</label>
                      <input
                        id="auth-name"
                        className="input auth-input"
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Sokha Chan"
                      />
                    </div>
                  )}

                  {mode === "signup" && role === "seller" && (
                    <div className="auth-two-col">
                      <div className="field">
                        <label htmlFor="auth-store">Store / brand name</label>
                        <input
                          id="auth-store"
                          className="input auth-input"
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          placeholder="e.g. Angkor Linen"
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="auth-city">City</label>
                        <select
                          id="auth-city"
                          className="input auth-input"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                        >
                          {CAMBODIA_CITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="field">
                    <label htmlFor="auth-email">Email address</label>
                    <input
                      id="auth-email"
                      type="email"
                      className="input auth-input"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={isSeller ? "store@example.com" : "you@example.com"}
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="auth-password">Password</label>
                    <div className="auth-password-wrap">
                      <input
                        id="auth-password"
                        type={showPassword ? "text" : "password"}
                        className="input auth-input auth-password-input"
                        autoComplete={
                          mode === "signin" ? "current-password" : "new-password"
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                      />
                      <button
                        type="button"
                        className="auth-pw-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`btn auth-submit-btn ${isSeller ? "btn-plum" : "btn-sun"}`}
                  >
                    <span>
                      {mode === "signin"
                        ? isSeller
                          ? "Sign in to Seller Dashboard"
                          : "Sign in as Buyer"
                        : isSeller
                          ? "Create Seller Account"
                          : "Create Buyer Account"}
                    </span>
                  </button>
                </form>

                <div className="auth-switch-prompt">
                  {mode === "signin" ? (
                    <>
                      <span>New to Kesar?</span>{" "}
                      <button
                        type="button"
                        className="auth-inline-link"
                        onClick={() => {
                          setMode("signup");
                          setError(null);
                        }}
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      <span>Already have an account?</span>{" "}
                      <button
                        type="button"
                        className="auth-inline-link"
                        onClick={() => {
                          setMode("signin");
                          setError(null);
                        }}
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="auth-page" />}>
      <SignInContent />
    </Suspense>
  );
}
