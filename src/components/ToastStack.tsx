"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { UiIcon } from "@/components/Icons";

export function ToastStack() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="toast-stack"
      role="status"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="toast-item" data-tone={toast.tone}>
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            style={{
              border: 0,
              background: "transparent",
              color: "var(--mute)",
              padding: 2,
              display: "grid",
              placeItems: "center",
            }}
          >
            <UiIcon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
