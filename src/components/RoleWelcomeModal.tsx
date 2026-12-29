"use client";

import React, { useId } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import { KesarLogo } from "@/components/KesarLogo";

/**
 * First-visit Buyer or Seller choice modal.
 * Appears automatically on initial visit and can be reopened anytime to switch roles.
 */
export function RoleWelcomeModal() {
  const { welcomeOpen, setWelcomeOpen, chooseRole, user } = useStore();
  const router = useRouter();
  const titleId = useId();

  const handleSelectBuyer = () => {
    chooseRole("buyer");
    router.push("/");
  };

  const handleSelectSeller = () => {
    chooseRole("seller");
    router.push("/seller");
  };

  return (
    <ModalDialog
      open={welcomeOpen}
      onClose={() => setWelcomeOpen(false)}
      labelledBy={titleId}
      variant="modal-md"
    >
      <div className="role-modal-wrap">
        <div className="role-modal-top">
          <span className="sample-tag">Marketplace mode</span>
          <button
            type="button"
            className="close-btn"
            onClick={() => setWelcomeOpen(false)}
            aria-label="Continue browsing as Buyer"
          >
            <UiIcon name="close" size={16} />
          </button>
        </div>

        <div className="role-modal-head">
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
            <KesarLogo size="lg" />
          </div>
          <h1 id={titleId} className="role-modal-title">
            Welcome to Kesar
          </h1>
          <p className="role-modal-sub">
            Choose how you would like to enter the marketplace today.
          </p>
        </div>

        <div className="role-choice-grid">
          {/* Buyer Card */}
          <div
            className={`role-choice-card ${user.role === "buyer" ? "role-choice-active" : ""}`}
          >
            <div className="role-choice-icon role-icon-buyer" aria-hidden="true">
              <UiIcon name="bag" size={24} />
            </div>
            <h2 className="role-choice-name">I&apos;m a Buyer</h2>
            <p className="role-choice-desc">
              Shop fashion, beauty, and home goods from Cambodian sellers, save liked items, and check out easily.
            </p>
            <button
              type="button"
              className="btn btn-sun role-choice-btn"
              onClick={handleSelectBuyer}
              autoFocus
            >
              Shop as Buyer
            </button>
          </div>

          {/* Seller Card */}
          <div
            className={`role-choice-card ${user.role === "seller" ? "role-choice-active" : ""}`}
          >
            <div className="role-choice-icon role-icon-seller" aria-hidden="true">
              <UiIcon name="store" size={24} />
            </div>
            <h2 className="role-choice-name">I&apos;m a Seller</h2>
            <p className="role-choice-desc">
              Open your Seller Dashboard to publish new products, manage stock levels, and track customer orders.
            </p>
            <button
              type="button"
              className="btn btn-plum role-choice-btn"
              onClick={handleSelectSeller}
            >
              Open Seller Dashboard
            </button>
          </div>
        </div>

        <div className="role-modal-footnote-row">
          <p className="role-modal-footnote">
            Your choice is saved in this browser. You can switch anytime.
          </p>
          <button
            type="button"
            className="auth-inline-link"
            onClick={() => {
              setWelcomeOpen(false);
              router.push("/signin?mode=signup");
            }}
          >
            Sign in or create an account
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
