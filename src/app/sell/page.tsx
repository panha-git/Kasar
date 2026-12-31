"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";
import styles from "@/app/signin/SignIn.module.css";

const CAMBODIA_CITIES = [
  "Phnom Penh",
  "Siem Reap",
  "Battambang",
  "Kampot",
  "Sihanoukville",
  "Kep",
];

type SellerMode = "register" | "login";

/**
 * Seller registration preview. Secure account and identity services are not connected.
 */
export default function SellerRegisterPage() {
  const { user } = useStore();
  const router = useRouter();

  const [mode, setMode] = useState<SellerMode>("register");
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Phnom Penh");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerReady =
    fullName.trim().length >= 2 &&
    storeName.trim().length >= 2 &&
    phone.trim().length >= 7 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const loginReady =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= 6;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2 || storeName.trim().length < 2 || phone.trim().length < 7 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a contact name, store name, valid phone number, and valid email address.");
      return;
    }
    setError("Seller applications are not connected yet. No account, store, or verification record was created; your details were not saved.");
  };

  const handleSellerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("Seller authentication is not connected. No sign-in session was created.");
  };

  return (
    <div className={styles.shell}>
      {/* Left #F5F5F7 Brand Column — Identical visual structure to Buyer Login */}
      <aside className={styles.leftPane} aria-label="Seller preview for KASAR">
        <div className={styles.leftInner}>
          <Link href="/" className={styles.brandLink} aria-label="KASAR home">
            <KesarLogo size="md" />
          </Link>

          <h2 className={styles.leftHeading}>
            Sell your products
            <br />
            any item, anytime
          </h2>

          <div className={styles.leftVisualWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/auth-side-visual.png"
              alt="Seller workspace preview for KASAR"
              className={styles.leftVisualImg}
            />
          </div>
        </div>
      </aside>

      {/* Right Pure White Seller Registration Column */}
      <main className={styles.rightPane}>
        <Link href="/" className={styles.backLink}>
          <UiIcon name="arrow-left" size={14} />
          <span>Back to KASAR</span>
        </Link>

        <div className={styles.formBoxWide}>
          {user.role === "seller" ? (
            <div className={styles.signedInBox}>
              <div className={styles.avatarBadge} aria-hidden="true">
                {user.avatarInitials}
              </div>
              <h1 className={styles.formTitle} style={{ marginBottom: 4 }}>
                {user.name}
              </h1>
              <p className={styles.signedInMeta}>
                Local seller profile preview · not authenticated · {user.city}
              </p>
              <div className={styles.signedInActions}>
                <button
                  type="button"
                  className={`${styles.continueBtn} ${styles.continueBtnReady}`}
                  onClick={() => router.push("/seller")}
                >
                  Open Seller Studio
                </button>
                <button
                  type="button"
                  className={styles.outlineBtn}
                  onClick={() => router.push("/")}
                >
                  Back to marketplace
                </button>
              </div>
            </div>
          ) : mode === "register" ? (
            <>
              <h1 className={styles.formTitle}>Seller application preview · KASAR</h1>
              <p className={styles.formSubtitle}>
                Create a seller profile preview. Secure seller applications are not connected yet.
              </p>

              {error && (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleRegisterSubmit} noValidate>
                <div className={styles.twoCol}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-fullname" className={styles.fieldLabel}>
                      Contact name
                    </label>
                    <input
                      id="seller-fullname"
                      type="text"
                      autoComplete="name"
                      className={styles.textInput}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Your name"
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-storename" className={styles.fieldLabel}>
                      Store / shop name
                    </label>
                    <input
                      id="seller-storename"
                      type="text"
                      className={styles.textInput}
                      value={storeName}
                      onChange={(e) => {
                        setStoreName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="e.g. Angkor Linen"
                    />
                  </div>
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-phone" className={styles.fieldLabel}>
                      Phone number
                    </label>
                    <input
                      id="seller-phone"
                      type="tel"
                      autoComplete="tel"
                      className={styles.textInput}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="+855 12 345 678"
                    />
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-city" className={styles.fieldLabel}>
                      City / Province
                    </label>
                    <select
                      id="seller-city"
                      className={styles.textInput}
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

                <div className={styles.twoCol}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-email" className={styles.fieldLabel}>
                      Business email
                    </label>
                    <input
                      id="seller-email"
                      type="email"
                      autoComplete="email"
                      className={styles.textInput}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="store@example.com"
                    />
                  </div>

                </div>

                <button
                  type="submit"
                  className={`${styles.continueBtn} ${
                    registerReady ? styles.continueBtnReady : ""
                  }`}
                >
                  Submit interest (unavailable)
                </button>
              </form>

              <p className={styles.legalNote}>
                No information is sent or saved by this form. Do not enter identity documents or sensitive information; secure verification is not available yet. Review the <Link href="/help">Seller Guidelines</Link> and <Link href="/about">Terms of Service</Link>.
              </p>

              <div className={styles.bottomPrompt}>
                Already have a seller account?{" "}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => {
                    setMode("login");
                    setError(null);
                  }}
                >
                  Seller log in
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className={styles.formTitle}>Log in to Seller Studio</h1>
              <p className={styles.formSubtitle}>
                Seller sign-in is a preview only. No account or session is available.
              </p>

              {error && (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSellerLogin} noValidate>
                <div className={styles.fieldGroup}>
                  <label htmlFor="seller-login-email" className={styles.fieldLabel}>
                    Business email
                  </label>
                  <input
                    id="seller-login-email"
                    type="email"
                    autoComplete="email"
                    className={styles.textInput}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="store@example.com"
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="seller-login-pw" className={styles.fieldLabel}>
                    Password
                  </label>
                  <div className={styles.passwordWrap}>
                    <input
                      id="seller-login-pw"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      className={styles.textInput}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className={styles.pwToggle}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`${styles.continueBtn} ${
                    loginReady ? styles.continueBtnReady : ""
                  }`}
                >
                  Sign in (unavailable)
                </button>
              </form>

              <div className={styles.bottomPrompt}>
                New seller on Kesar?{" "}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                >
                  Register your store
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
