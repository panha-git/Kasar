"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";

export default function ContactPage() {
  const { pushToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    pushToast("Message received (demo preview)", "ok");
  };

  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to Kesar</span>
        </Link>
      </div>
      <article className="info-card" style={{ maxWidth: 560 }}>
        <h1 className="page-heading">Contact Kesar</h1>
        <p className="page-sub" style={{ marginBottom: 18 }}>
          Questions about sellers, orders, or returns? Send us a note.
        </p>

        {sent ? (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: "var(--ok-bg)",
              color: "var(--ok)",
              fontWeight: 600,
              fontSize: "0.9rem",
            }}
          >
            Thanks, {name}! Your message has been recorded in this preview.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
            <div className="field">
              <label htmlFor="ct-name">Your name</label>
              <input
                id="ct-name"
                className="input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ct-email">Email</label>
              <input
                id="ct-email"
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ct-msg">Message</label>
              <textarea
                id="ct-msg"
                className="input"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-sun">
              Send message
            </button>
          </form>
        )}
      </article>
    </main>
  );
}
