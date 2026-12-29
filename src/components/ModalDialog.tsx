"use client";

import React, { useEffect, useRef } from "react";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  ariaLabel?: string;
  variant?: "modal" | "modal-sm" | "modal-md" | "drawer";
  children: React.ReactNode;
}

/**
 * Native <dialog> modal wrapper adhering to Modern Web Guidance:
 * - Uses showModal() for top-layer promotion, inert page, Esc dismissal, and focus return.
 * - Does not add redundant role="dialog" or aria-modal.
 * - Uses closedby="any" with a pointerdown/pointerup bounds fallback where closedBy is unsupported.
 */
export function ModalDialog({
  open,
  onClose,
  labelledBy,
  ariaLabel,
  variant = "modal",
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss when native closedBy isn't supported (e.g., Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const className =
    variant === "drawer"
      ? "ks-drawer"
      : variant === "modal-sm"
        ? "ks-dialog ks-dialog-sm"
        : variant === "modal-md"
          ? "ks-dialog ks-dialog-md"
          : "ks-dialog";

  return (
    <dialog
      ref={dialogRef}
      className={className}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : ariaLabel}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {open ? children : null}
    </dialog>
  );
}
