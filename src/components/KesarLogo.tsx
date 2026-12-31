import React from "react";

interface KesarLogoProps {
  /** Scale preset for the wordmark */
  size?: "sm" | "md" | "lg";
  /** Use light text for dark green backgrounds */
  inverted?: boolean;
}

/**
 * Pure typographic KASAR wordmark logo:
 * Editorial italic Playfair Display wordmark anchored by a subtle saffron dot.
 */
export function KesarLogo({
  size = "md",
  inverted = false,
}: KesarLogoProps) {
  const fontSize =
    size === "lg" ? "2.15rem" : size === "sm" ? "1.32rem" : "1.62rem";

  return (
    <span
      className="kesar-wordmark"
      style={{
        color: inverted ? "#FFFFFF" : "var(--plum)",
        fontSize,
      }}
    >
      KASAR<span className="kesar-wordmark-dot" aria-hidden="true">.</span>
    </span>
  );
}
