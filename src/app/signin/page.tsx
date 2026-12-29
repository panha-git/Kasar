"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";
import styles from "./SignIn.module.css";

type AuthMode = "signin" | "signup";

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
      />
    </svg>
  );
}

function FacebookGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="currentColor" />
      <path
        fill="#C4C7CE"
        d="M13.4 19.5v-6.6h2.2l.33-2.6h-2.53V8.65c0-.75.21-1.26 1.29-1.26h1.37V5.06c-.24-.03-1.05-.1-2-.1-1.98 0-3.33 1.21-3.33 3.43v1.91H8.5v2.6h2.23v6.6h2.67Z"
      />
    </svg>
  );
}

function AppleGlyph() {
  return (
    <svg width="16" height="18" viewBox="0 0 17 20" fill="currentColor" aria-hidden="true">
      <path d="M13.74 10.62c-.02-2.06 1.68-3.05 1.76-3.1-.96-1.4-2.45-1.59-2.98-1.61-1.26-.13-2.48.75-3.12.75-.64 0-1.64-.73-2.7-.71-1.39.02-2.67.81-3.38 2.06-1.45 2.51-.37 6.23 1.04 8.27.69 1 1.51 2.12 2.59 2.08 1.04-.04 1.44-.67 2.7-.67 1.25 0 1.61.67 2.7.65 1.12-.02 1.83-1.01 2.51-2.01.79-1.15 1.12-2.27 1.14-2.33-.03-.01-2.24-.86-2.26-3.38ZM11.68 4.42c.57-.7.96-1.66.85-2.62-.82.03-1.82.55-2.41 1.24-.52.61-.99 1.59-.86 2.53.92.07 1.85-.46 2.42-1.15Z" />
    </svg>
  );
}

/**
 * Dedicated Buyer Login / Sign up page (/signin).
 * Matches the clean two-column reference layout for shopping & buying products on Kesar.
 */
export default function BuyerLoginPage() {
  const { user, setUserProfile } = useStore();
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [step, setStep] = useState<"email" | "details">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignedIn = user.role !== "guest";
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleContinueEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!emailValid) {
      setError("Please enter a valid email address.");
      return;
    }
    setStep("details");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "signup" && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    const rawDisplay =
      mode === "signup"
        ? name.trim()
        : email.split("@")[0].replace(/[._-]/g, " ") || "Kesar Buyer";

    const formattedName = rawDisplay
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
      role: "buyer",
      avatarInitials: initials || "KB",
      city: user.city || "Phnom Penh",
    });

    router.push("/");
  };

  const handleSocialLogin = (provider: "Google" | "Facebook" | "Apple") => {
    setUserProfile({
      name: `${provider} Buyer`,
      email: `buyer@${provider.toLowerCase()}.demo`,
      role: "buyer",
      avatarInitials: "KB",
      city: "Phnom Penh",
    });
    router.push("/");
  };

  const handleSignOut = () => {
    setUserProfile({
      name: "Guest",
      email: "",
      role: "guest",
      avatarInitials: "G",
      city: "Phnom Penh",
    });
    setStep("email");
    setEmail("");
    setName("");
    setPassword("");
    setError(null);
  };

  return (
    <div className={styles.shell}>
      <aside className={styles.leftPane} aria-label="Kesar Buyer Login">
        <div className={styles.leftInner}>
          <Link href="/" className={styles.brandLink} aria-label="Kesar home">
            <KesarLogo size="md" />
          </Link>

          <h2 className={styles.leftHeading}>
            Buy or discover
            <br />
            any item, anytime
          </h2>

          <div className={styles.leftVisualWrap}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/auth-side-visual.png"
              alt="Curated everyday products on Kesar"
              className={styles.leftVisualImg}
            />
          </div>
        </div>
      </aside>

      <main className={styles.rightPane}>
        <Link href="/" className={styles.backLink}>
          <UiIcon name="arrow-left" size={14} />
          <span>Back to Kesar</span>
        </Link>

        <div className={styles.formBox}>
          {isSignedIn ? (
            <div className={styles.signedInBox}>
              <div className={styles.avatarBadge} aria-hidden="true">
                {user.avatarInitials}
              </div>
              <h1 className={styles.formTitle} style={{ marginBottom: 4 }}>
                {user.name}
              </h1>
              <p className={styles.signedInMeta}>
                Signed in as {user.role === "seller" ? "Seller" : "Buyer"}
                {user.email ? ` · ${user.email}` : ""}
              </p>

              <div className={styles.signedInActions}>
                <button
                  type="button"
                  className={`${styles.continueBtn} ${styles.continueBtnReady}`}
                  onClick={() => router.push("/")}
                >
                  Continue shopping
                </button>
                {user.role === "seller" ? (
                  <button
                    type="button"
                    className={styles.outlineBtn}
                    onClick={() => router.push("/seller")}
                  >
                    Open Seller Studio
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.outlineBtn}
                    onClick={() => router.push("/sell")}
                  >
                    Register to become a Seller
                  </button>
                )}
                <button
                  type="button"
                  className={styles.outlineBtn}
                  onClick={handleSignOut}
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className={styles.formTitle}>
                {mode === "signin" ? "Log in to Kesar" : "Sign up for Kesar"}
              </h1>

              {error && (
                <div className={styles.errorBox} role="alert">
                  {error}
                </div>
              )}

              {step === "email" ? (
                <form onSubmit={handleContinueEmail} noValidate>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="buyer-email" className={styles.fieldLabel}>
                      Email address
                    </label>
                    <input
                      id="buyer-email"
                      type="email"
                      autoComplete="email"
                      className={styles.textInput}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter your email"
                    />
                  </div>

                  <button
                    type="submit"
                    className={`${styles.continueBtn} ${
                      emailValid ? styles.continueBtnReady : ""
                    }`}
                  >
                    Continue
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className={styles.emailPill}>
                    <span>{email.trim()}</span>
                    <button
                      type="button"
                      className={styles.changeBtn}
                      onClick={() => {
                        setStep("email");
                        setError(null);
                      }}
                    >
                      Change
                    </button>
                  </div>

                  {mode === "signup" && (
                    <div className={styles.fieldGroup}>
                      <label htmlFor="buyer-name" className={styles.fieldLabel}>
                        Full name
                      </label>
                      <input
                        id="buyer-name"
                        type="text"
                        autoComplete="name"
                        className={styles.textInput}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </div>
                  )}

                  <div className={styles.fieldGroup}>
                    <label htmlFor="buyer-password" className={styles.fieldLabel}>
                      Password
                    </label>
                    <div className={styles.passwordWrap}>
                      <input
                        id="buyer-password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          mode === "signin" ? "current-password" : "new-password"
                        }
                        className={styles.textInput}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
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
                    className={`${styles.continueBtn} ${styles.continueBtnReady}`}
                  >
                    {mode === "signin" ? "Log in" : "Create account"}
                  </button>
                </form>
              )}

              <div className={styles.orDivider} aria-hidden="true">
                or
              </div>

              <div className={styles.socialStack}>
                <button
                  type="button"
                  className={`${styles.socialBtn} ${styles.googleBtn}`}
                  onClick={() => handleSocialLogin("Google")}
                >
                  <GoogleGlyph />
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  className={`${styles.socialBtn} ${styles.facebookBtn}`}
                  onClick={() => handleSocialLogin("Facebook")}
                >
                  <FacebookGlyph />
                  <span>Continue with Facebook</span>
                </button>

                <button
                  type="button"
                  className={`${styles.socialBtn} ${styles.appleBtn}`}
                  onClick={() => handleSocialLogin("Apple")}
                >
                  <AppleGlyph />
                  <span>Continue with Apple</span>
                </button>
              </div>

              <p className={styles.legalNote}>
                This site is protected by reCAPTCHA Enterprise and the Kesar{" "}
                <Link href="/help">Privacy Policy</Link> and{" "}
                <Link href="/about">Terms of Service</Link> apply.
              </p>

              <div className={styles.bottomPrompt}>
                {mode === "signin" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      className={styles.inlineLinkBtn}
                      onClick={() => {
                        setMode("signup");
                        setError(null);
                      }}
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className={styles.inlineLinkBtn}
                      onClick={() => {
                        setMode("signin");
                        setError(null);
                      }}
                    >
                      Log in
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
