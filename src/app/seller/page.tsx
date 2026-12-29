"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { SellerStudioView } from "@/components/SellerStudioView";
import { UiIcon } from "@/components/Icons";
import { SAMPLE_DATA_LABEL } from "@/data/catalog";

export default function SellerPage() {
  const { chooseRole, setWelcomeOpen } = useStore();
  const router = useRouter();

  return (
    <main className="wrap category-page-wrap">
      <div className="pdp-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Link
            href="/"
            className="pdp-back-link"
            onClick={() => chooseRole("buyer")}
          >
            <UiIcon name="arrow-left" size={16} />
            <span>Switch to Buyer Marketplace</span>
          </Link>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span className="sample-tag" title={SAMPLE_DATA_LABEL}>
            Sample seller data
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setWelcomeOpen(true)}
          >
            Change role
          </button>
          <button
            type="button"
            className="btn btn-sun btn-sm"
            onClick={() => {
              chooseRole("buyer");
              router.push("/");
            }}
          >
            Shop as Buyer
          </button>
        </div>
      </div>

      <SellerStudioView />
    </main>
  );
}
