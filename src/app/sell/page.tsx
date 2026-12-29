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
 * Dedicated Seller Registration page (/sell).
 * Uses the exact same clean two-column split-screen layout as Buyer Login,
 * focused on verifying and registering Cambodian sellers (Full Name, Store Name,
 * National ID / Passport + ID photo upload, Phone, City, Email, Password).
 */
export default function SellerRegisterPage() {
  const { user, setUserProfile } = useStore();
  const router = useRouter();

  const [mode, setMode] = useState<SellerMode>("register");
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [idType, setIdType] = useState<"national_id" | "passport">("national_id");
  const [idNumber, setIdNumber] = useState("");
  const [idFileName, setIdFileName] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Phnom Penh");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerReady =
    fullName.trim().length >= 2 &&
    storeName.trim().length >= 2 &&
    idNumber.trim().length >= 6 &&
    phone.trim().length >= 7 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
    password.length >= 6;

  const loginReady =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length >= 6;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full legal name as shown on your ID.");
      return;
    }
    if (storeName.trim().length < 2) {
      setError("Please enter your store or brand name.");
      return;
    }
    if (idNumber.trim().length < 6) {
      setError("Please enter a valid National ID or Passport number.");
      return;
    }
    if (phone.trim().length < 7) {
      setError("Please enter a valid Cambodia phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const formattedStore = storeName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");

    const initials = formattedStore
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    setUserProfile({
      name: formattedStore,
      email: email.trim(),
      role: "seller",
      avatarInitials: initials || "KS",
      city,
    });

    router.push("/seller");
  };

  const handleSellerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid seller email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const rawName = email.split("@")[0].replace(/[._-]/g, " ") || "Kesar Seller";
    const formattedName = rawName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(" ");

    setUserProfile({
      name: formattedName,
      email: email.trim(),
      role: "seller",
      avatarInitials: formattedName.slice(0, 2).toUpperCase() || "KS",
      city: user.city || "Phnom Penh",
    });

    router.push("/seller");
  };

  return (
    <div className={styles.shell}>
      {/* Left #F5F5F7 Brand Column — Identical visual structure to Buyer Login */}
      <aside className={styles.leftPane} aria-label="Register as a Kesar Seller">
        <div className={styles.leftInner}>
          <Link href="/" className={styles.brandLink} aria-label="Kesar home">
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
              alt="Start selling products on Kesar"
              className={styles.leftVisualImg}
            />
          </div>
        </div>
      </aside>

      {/* Right Pure White Seller Registration Column */}
      <main className={styles.rightPane}>
        <Link href="/" className={styles.backLink}>
          <UiIcon name="arrow-left" size={14} />
          <span>Back to Kesar</span>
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
                Registered Kesar Seller · {user.city}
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
              <h1 className={styles.formTitle}>Register as a Kesar Seller</h1>
              <p className={styles.formSubtitle}>
                Verify your identity with your National ID or Passport to open
                your storefront and list products on Kesar.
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
                      Full legal name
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
                      placeholder="Name on National ID"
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
                    <label htmlFor="seller-id-type" className={styles.fieldLabel}>
                      ID document type
                    </label>
                    <select
                      id="seller-id-type"
                      className={styles.textInput}
                      value={idType}
                      onChange={(e) =>
                        setIdType(e.target.value as "national_id" | "passport")
                      }
                    >
                      <option value="national_id">Cambodian National ID</option>
                      <option value="passport">Passport</option>
                    </select>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-id-num" className={styles.fieldLabel}>
                      {idType === "national_id" ? "National ID number" : "Passport number"}
                    </label>
                    <input
                      id="seller-id-num"
                      type="text"
                      className={styles.textInput}
                      value={idNumber}
                      onChange={(e) => {
                        setIdNumber(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder={
                        idType === "national_id" ? "e.g. 010928374" : "e.g. N01234567"
                      }
                    />
                  </div>
                </div>

                <div className={styles.fieldGroup}>
                  <span className={styles.fieldLabel}>
                    Upload ID photo (optional for preview)
                  </span>
                  <label htmlFor="seller-id-file" className={styles.idUploadBox}>
                    <span className={idFileName ? styles.idUploadFileName : undefined}>
                      {idFileName
                        ? idFileName
                        : "Front photo of your National ID or Passport"}
                    </span>
                    <span className={styles.idUploadAction}>
                      {idFileName ? "Change" : "Choose file"}
                    </span>
                  </label>
                  <input
                    id="seller-id-file"
                    type="file"
                    accept="image/*,.pdf"
                    className={styles.hiddenInput}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setIdFileName(f ? f.name : null);
                    }}
                  />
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

                  <div className={styles.fieldGroup}>
                    <label htmlFor="seller-password" className={styles.fieldLabel}>
                      Password
                    </label>
                    <div className={styles.passwordWrap}>
                      <input
                        id="seller-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        className={styles.textInput}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="6+ characters"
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
                </div>

                <button
                  type="submit"
                  className={`${styles.continueBtn} ${
                    registerReady ? styles.continueBtnReady : ""
                  }`}
                >
                  Complete Seller Registration
                </button>
              </form>

              <p className={styles.legalNote}>
                Preview mode — identity fields are validated locally in your browser
                and not uploaded to a remote server. By registering, Kesar{" "}
                <Link href="/help">Seller Guidelines</Link> and{" "}
                <Link href="/about">Terms of Service</Link> apply.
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
                Sign in with your registered seller email to manage products and
                orders.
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
                  Continue to Seller Studio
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
