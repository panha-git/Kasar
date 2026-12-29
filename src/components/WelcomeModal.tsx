"use client";

import React, { useId, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "@/components/ModalDialog";
import { UiIcon } from "@/components/Icons";
import type { ThemeChoice, UserRole } from "@/types/store";

const PRESET_PROFILES = [
  {
    name: "Panha Sok",
    email: "panha@kesar.shop",
    role: "buyer" as UserRole,
    avatarInitials: "PS",
    city: "Portland",
    desc: "Shop curated catalog, save wishlists, apply promo codes & track orders.",
  },
  {
    name: "VANTA Studio Ops",
    email: "studio@vanta.kesar.shop",
    role: "seller" as UserRole,
    avatarInitials: "VS",
    city: "Kyoto",
    desc: "Manage order fulfillment, restock inventory & publish new products live.",
  },
  {
    name: "Guest Visitor",
    email: "guest@kesar.shop",
    role: "guest" as UserRole,
    avatarInitials: "GV",
    city: "San Francisco",
    desc: "Explore all 25 products across 6 categories immediately without signing in.",
  },
];

export function WelcomeModal() {
  const {
    welcomeOpen,
    setWelcomeOpen,
    user,
    setUserProfile,
    theme,
    resolvedTheme,
    setThemeChoice,
  } = useStore();

  const titleId = useId();
  const [customName, setCustomName] = useState(user.name);
  const [customEmail, setCustomEmail] = useState(user.email);

  const handleCustomSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim() || "Kesar Member";
    const initials = cleanName
      .split(/\s+/)
      .map((s) => s[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    setUserProfile({
      ...user,
      name: cleanName,
      email: customEmail.trim() || "member@kesar.shop",
      avatarInitials: initials || "KM",
    });
    setWelcomeOpen(false);
  };

  return (
    <ModalDialog
      open={welcomeOpen}
      onClose={() => setWelcomeOpen(false)}
      labelledBy={titleId}
      variant="modal-sm"
    >
      <div style={{ padding: "24px 22px 22px" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            className="close-btn"
            onClick={() => setWelcomeOpen(false)}
            aria-label="Close welcome modal"
          >
            <UiIcon name="close" size={16} />
          </button>
        </div>

        <div style={{ textAlign: "center", marginBottom: 18 }}>
          <div className="welcome-logo" aria-hidden="true">
            K
          </div>
          <h1
            id={titleId}
            style={{
              margin: "0 0 6px",
              fontSize: "1.35rem",
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            Welcome to Kesar
          </h1>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--mute)" }}>
            Choose how you want to explore the marketplace — every flow is live and connected.
          </p>
        </div>

        <div style={{ display: "grid", gap: 10, marginBottom: 18 }}>
          {PRESET_PROFILES.map((preset) => {
            const active = user.role === preset.role && user.email === preset.email;
            return (
              <button
                key={preset.role}
                type="button"
                onClick={() => {
                  setUserProfile({
                    name: preset.name,
                    email: preset.email,
                    role: preset.role,
                    avatarInitials: preset.avatarInitials,
                    city: preset.city,
                  });
                  setCustomName(preset.name);
                  setCustomEmail(preset.email);
                  setWelcomeOpen(false);
                }}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 14,
                  border: active
                    ? "2px solid var(--plum)"
                    : "1px solid var(--line)",
                  background: active ? "var(--plum-soft)" : "var(--card-2)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: "var(--plum)",
                    color: "var(--sun)",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    flexShrink: 0,
                  }}
                >
                  {preset.avatarInitials}
                </span>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <strong style={{ fontSize: "0.92rem" }}>{preset.name}</strong>
                    <span
                      className="pill-badge pill-soft"
                      style={{ textTransform: "capitalize" }}
                    >
                      {preset.role}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "var(--mute)", marginTop: 2 }}>
                    {preset.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Three-state color scheme control inside settings surface per Modern Web Guidance */}
        <div
          style={{
            padding: 12,
            borderRadius: 14,
            border: "1px solid var(--line)",
            background: "var(--card-2)",
            marginBottom: 16,
          }}
        >
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--mute)",
              marginBottom: 8,
            }}
          >
            Appearance
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(
              [
                ["light", "Light (Default)"],
                ["dark", "Dark"],
                ["system", `System (${resolvedTheme})`],
              ] as [ThemeChoice, string][]
            ).map(([choice, label]) => (
              <button
                key={choice}
                type="button"
                className="chip"
                aria-pressed={theme === choice}
                onClick={() => setThemeChoice(choice)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleCustomSave}
          style={{
            display: "grid",
            gap: 10,
            paddingTop: 12,
            borderTop: "1px solid var(--line)",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div className="field">
              <label htmlFor="acc-name">Display Name</label>
              <input
                id="acc-name"
                className="input"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="acc-email">Email</label>
              <input
                id="acc-email"
                type="email"
                className="input"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-plum">
            Save Profile & Continue
          </button>
        </form>
      </div>
    </ModalDialog>
  );
}
