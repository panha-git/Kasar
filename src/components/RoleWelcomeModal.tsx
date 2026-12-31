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
          <span className="sample-tag">Preview mode · not authenticated</span>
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
            Welcome to KASAR
          </h1>
          <p className="role-modal-sub">
            Choose a local interface preview. This does not create an account or grant seller permissions.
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
              Browse the sample catalog and try guest cart and wishlist interactions in this browser.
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
              Open a local seller interface preview. Publishing and fulfillment are unavailable until backend services connect.
            </p>
            <button
              type="button"
              className="btn btn-plum role-choice-btn"
              onClick={handleSelectSeller}
            >
              Open Seller Preview
            </button>
          </div>
        </div>

        <div className="role-modal-footnote-row">
          <p className="role-modal-footnote">
            No sign-in or server role is created. You can switch preview modes anytime.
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
