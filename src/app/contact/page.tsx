"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UiIcon } from "@/components/Icons";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setNotice("Messaging is not connected. No message was sent or saved.");
  };

  return (
    <main className="wrap info-page-wrap">
      <div className="pdp-topbar">
        <Link href="/" className="pdp-back-link">
          <UiIcon name="arrow-left" size={16} />
          <span>Back to KASAR</span>
        </Link>
      </div>
      <article className="info-card" style={{ maxWidth: 560 }}>
        <h1 className="page-heading">Contact KASAR</h1>
        <p className="page-sub" style={{ marginBottom: 18 }}>
          Questions about sellers, orders, or returns? Messaging is not connected yet.
        </p>
        <p role="note" className="info-body">
          Text entered below stays in this page only and will not be sent or saved.
        </p>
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
            {notice && <p role="status" className="info-body">{notice}</p>}
        </form>
      </article>
    </main>
  );
}
