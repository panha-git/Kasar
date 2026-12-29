import React from "react";
import type { CategoryIcon, GalleryAngle } from "@/types/store";

export function CategoryGlyph({
  icon,
  size = 22,
  className = "ic",
}: {
  icon: CategoryIcon;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
    >
      {icon === "i-dress" && (
        <>
          <path d="M9 3h6l1 4-2 3 4 11H6l4-11-2-3 1-4Z" />
          <path d="M9.5 10h5" />
        </>
      )}
      {icon === "i-top" && (
        <path d="M8 4 4 7l2 3 2-1v11h8V9l2 1 2-3-4-3a4 4 0 0 1-8 0Z" />
      )}
      {icon === "i-coat" && (
        <>
          <path d="M8 3 4 6l-1 10 3 1V9l1 12h10l1-12v8l3-1-1-10-4-3-4 4-4-4Z" />
          <path d="M12 7v14" />
        </>
      )}
      {icon === "i-shoe" && (
        <>
          <path d="M3 16c0-2 1-3 3-3h3l3-4 3 3c2 1 4 1 6 2v4H3v-2Z" />
          <path d="M3 18h18" />
        </>
      )}
      {icon === "i-sneaker" && (
        <>
          <path d="M3 15.5 7 9l3.5 2.5L13 10c2 2 5 2.5 8 3.5V18H3v-2.5Z" />
          <path d="M8.5 12.5 10 14" />
          <path d="M11 11.5 12.5 13" />
          <path d="M3 18h18" />
        </>
      )}
      {icon === "i-bag" && (
        <>
          <rect x="4" y="8" width="16" height="12" rx="2.5" />
          <path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2" />
          <path d="M9 13h6" />
        </>
      )}
      {icon === "i-watch" && (
        <>
          <circle cx="12" cy="12" r="5.5" />
          <path d="M9.5 6.8 10 3h4l.5 3.8" />
          <path d="M9.5 17.2 10 21h4l.5-3.8" />
          <path d="M12 9.5V12l2 1.2" />
        </>
      )}
      {icon === "i-ring" && (
        <>
          <circle cx="12" cy="13.5" r="6" />
          <path d="M9.5 6.5 12 4l2.5 2.5L12 8.5 9.5 6.5Z" />
        </>
      )}
      {icon === "i-bottle" && (
        <>
          <path d="M10 3h4v2.5l1.5 2a3 3 0 0 1 .5 1.7V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9.2a3 3 0 0 1 .5-1.7L10 5.5V3Z" />
          <path d="M9 2h6" />
          <path d="M8 12h8" />
        </>
      )}
      {icon === "i-serum" && (
        <>
          <path d="M10 3h4v3h-4V3Z" />
          <path d="M9 6h6l1 4v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-9l1-4Z" />
          <path d="M12 11c1.3 1.7 2 2.7 2 3.7a2 2 0 1 1-4 0c0-1 .7-2 2-3.7Z" />
        </>
      )}
      {icon === "i-mug" && (
        <>
          <path d="M5 8h11v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z" />
          <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" />
          <path d="M8 5c0-1 .7-1.5.7-2.5" />
          <path d="M12 5c0-1 .7-1.5.7-2.5" />
        </>
      )}
      {icon === "i-lamp" && (
        <>
          <path d="M5 11a7 7 0 0 1 14 0H5Z" />
          <path d="M12 11v9" />
          <path d="M8 20h8" />
        </>
      )}
    </svg>
  );
}

/**
 * Color-reactive product studio artwork supporting 3 gallery angles:
 * - "front": clean hero product view
 * - "detail": zoomed-in finish/material close-up with lighting ring
 * - "scale": rotated perspective with subtle dimension guide & variant label
 */
export function ProductArtwork({
  icon,
  colorHex,
  isBottle,
  sku,
  size = 128,
  angle = "front",
  variantTag,
}: {
  icon: CategoryIcon;
  colorHex: string;
  isBottle?: boolean;
  sku?: string;
  size?: number;
  angle?: GalleryAngle;
  variantTag?: string;
}) {
  const accent = colorHex || "#0F3D34";

  const transform =
    angle === "detail"
      ? "translate(70 70) scale(1.26) translate(-70 -62)"
      : angle === "scale"
        ? "translate(70 70) rotate(-7) scale(0.92) translate(-70 -70)"
        : undefined;

  const shape =
    isBottle || icon === "i-bottle" ? (
      <>
        <ellipse cx="70" cy="126" rx="30" ry="6" fill="rgba(15,61,52,0.14)" />
        <path
          d="M55 21 C55 11, 85 11, 85 21"
          fill="none"
          stroke="#1C2422"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <rect x="54" y="20" width="32" height="14" rx="4" fill="#1C2422" />
        <rect x="56" y="34" width="28" height="7" rx="2" fill="#CBD5E1" />
        <path
          d="M50 48 C50 42, 56 40, 70 40 C84 40, 90 42, 90 48 L92 114 C92 120, 86 123, 70 123 C54 123, 48 120, 48 114 Z"
          fill={accent}
        />
        <path
          d="M56 49 L55 113"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect
          x="53"
          y="74"
          width="34"
          height="16"
          rx="4"
          fill="rgba(255,255,255,0.16)"
        />
        <text
          x="70"
          y="85.5"
          textAnchor="middle"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1.6"
          fill="#FFFFFF"
          opacity="0.92"
        >
          {sku ? sku.slice(0, 4) : "VNT"}
        </text>
      </>
    ) : (
      <>
        <ellipse cx="70" cy="124" rx="38" ry="6.5" fill="rgba(15,61,52,0.13)" />
        {icon === "i-dress" && (
          <>
            <path
              d="M52 24 L88 24 L92 46 L82 58 L104 118 L36 118 L58 58 L48 46 Z"
              fill={accent}
            />
            <path d="M56 58 H84" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" />
            <path
              d="M64 24 C66 33, 74 33, 76 24"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2.5"
            />
          </>
        )}
        {icon === "i-top" && (
          <>
            <path
              d="M48 28 L24 46 L36 66 L48 58 L48 116 L92 116 L92 58 L104 66 L116 46 L92 28 C86 38, 54 38, 48 28 Z"
              fill={accent}
            />
            <path
              d="M55 34 C62 42, 78 42, 85 34"
              fill="none"
              stroke="rgba(255,255,255,0.38)"
              strokeWidth="3"
            />
          </>
        )}
        {icon === "i-coat" && (
          <>
            <path
              d="M46 24 L24 42 L20 96 L36 98 L42 60 L44 118 L96 118 L98 60 L104 98 L120 96 L116 42 L94 24 L70 46 Z"
              fill={accent}
            />
            <line
              x1="70"
              y1="46"
              x2="70"
              y2="118"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="2.5"
            />
            <circle cx="63" cy="68" r="2.6" fill="#FFC533" />
            <circle cx="63" cy="84" r="2.6" fill="#FFC533" />
          </>
        )}
        {(icon === "i-shoe" || icon === "i-sneaker") && (
          <>
            <path
              d="M22 92 C22 76, 36 66, 48 52 L66 64 L80 56 C92 70, 108 72, 120 80 L120 100 L22 100 Z"
              fill={accent}
            />
            <rect
              x="20"
              y="99"
              width="102"
              height="12"
              rx="6"
              fill="#F1F3EE"
              stroke="rgba(15,61,52,0.22)"
              strokeWidth="2"
            />
            <line
              x1="58"
              y1="67"
              x2="66"
              y2="75"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="68"
              y1="62"
              x2="76"
              y2="70"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
        {icon === "i-bag" && (
          <>
            <path
              d="M50 52 V38 C50 26, 90 26, 90 38 V52"
              fill="none"
              stroke={accent}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <rect x="30" y="48" width="80" height="68" rx="12" fill={accent} />
            <rect
              x="30"
              y="48"
              width="80"
              height="22"
              rx="10"
              fill="rgba(255,255,255,0.12)"
            />
            <rect x="61" y="64" width="18" height="9" rx="4" fill="#FFC533" />
          </>
        )}
        {icon === "i-watch" && (
          <>
            <rect x="57" y="16" width="26" height="106" rx="8" fill="#2A3331" />
            <circle cx="70" cy="69" r="32" fill="#CBD5E1" />
            <circle cx="70" cy="69" r="27" fill={accent} />
            <line
              x1="70"
              y1="69"
              x2="70"
              y2="50"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="70"
              y1="69"
              x2="84"
              y2="75"
              stroke="#FFC533"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="70" cy="69" r="3.5" fill="#FFFFFF" />
          </>
        )}
        {icon === "i-ring" && (
          <>
            <circle
              cx="70"
              cy="76"
              r="34"
              fill="none"
              stroke={accent}
              strokeWidth="14"
            />
            <circle
              cx="70"
              cy="76"
              r="34"
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="4"
              strokeDasharray="34 180"
            />
            <polygon
              points="70,22 86,38 70,50 54,38"
              fill="#FFC533"
              stroke={accent}
              strokeWidth="3"
            />
          </>
        )}
        {icon === "i-serum" && (
          <>
            <rect x="61" y="18" width="18" height="16" rx="4" fill="#1C2422" />
            <rect x="55" y="32" width="30" height="9" rx="3" fill="#CBD5E1" />
            <rect x="44" y="41" width="52" height="77" rx="14" fill={accent} />
            <rect
              x="52"
              y="60"
              width="36"
              height="42"
              rx="6"
              fill="rgba(255,255,255,0.88)"
            />
            <path
              d="M70 70 C75 77, 77 81, 77 85 A7 7 0 1 1 63 85 C63 81, 65 77, 70 70 Z"
              fill={accent}
            />
          </>
        )}
        {icon === "i-mug" && (
          <>
            <path
              d="M94 56 H104 C114 56, 114 90, 104 90 H94"
              fill="none"
              stroke={accent}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M36 44 H96 V94 C96 108, 84 116, 66 116 C48 116, 36 108, 36 94 Z"
              fill={accent}
            />
            <rect
              x="36"
              y="44"
              width="60"
              height="9"
              rx="4"
              fill="rgba(255,255,255,0.2)"
            />
            <path
              d="M54 34 Q57 26 54 20"
              fill="none"
              stroke="rgba(15,61,52,0.35)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M74 34 Q77 26 74 20"
              fill="none"
              stroke="rgba(15,61,52,0.35)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
        {icon === "i-lamp" && (
          <>
            <ellipse
              cx="70"
              cy="64"
              rx="40"
              ry="12"
              fill="rgba(255,197,51,0.3)"
            />
            <path d="M30 62 C30 34, 110 34, 110 62 Z" fill={accent} />
            <rect x="65" y="62" width="10" height="48" rx="4" fill={accent} />
            <rect x="44" y="108" width="52" height="10" rx="5" fill={accent} />
            <ellipse cx="70" cy="62" rx="26" ry="5" fill="#FFC533" />
          </>
        )}
      </>
    );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      role="img"
      aria-hidden="true"
    >
      {angle === "detail" && (
        <circle
          cx="70"
          cy="70"
          r="58"
          fill="rgba(255,255,255,0.45)"
          stroke="rgba(15,61,52,0.12)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      )}
      {angle === "scale" && (
        <>
          <line
            x1="18"
            y1="24"
            x2="18"
            y2="118"
            stroke="rgba(15,61,52,0.28)"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
          <line x1="14" y1="24" x2="22" y2="24" stroke="rgba(15,61,52,0.35)" strokeWidth="1.4" />
          <line x1="14" y1="118" x2="22" y2="118" stroke="rgba(15,61,52,0.35)" strokeWidth="1.4" />
          {variantTag && (
            <text
              x="122"
              y="26"
              textAnchor="end"
              fontSize="8"
              fontWeight="700"
              fill="#0F3D34"
              opacity="0.7"
            >
              {variantTag}
            </text>
          )}
        </>
      )}
      <g transform={transform}>{shape}</g>
    </svg>
  );
}

export function UiIcon({
  name,
  size = 18,
  filled = false,
}: {
  name:
    | "search"
    | "heart"
    | "bag"
    | "star"
    | "check"
    | "verified"
    | "truck"
    | "return"
    | "arrow-left"
    | "close"
    | "sun"
    | "moon"
    | "store"
    | "box"
    | "plus"
    | "minus"
    | "trash"
    | "tag"
    | "shield"
    | "user"
    | "sparkle"
    | "sliders";
  size?: number;
  filled?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </>
      )}
      {name === "heart" && (
        <path d="M12 20.5s-7.5-4.7-9.3-9A5.2 5.2 0 0 1 12 6.8a5.2 5.2 0 0 1 9.3 4.7c-1.8 4.3-9.3 9-9.3 9Z" />
      )}
      {name === "bag" && (
        <>
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </>
      )}
      {name === "star" && (
        <polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5" />
      )}
      {name === "check" && <path d="m5 12.5 4.2 4.2L19 7" />}
      {name === "verified" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12.2 2.3 2.3 4.8-4.8" />
        </>
      )}
      {name === "truck" && (
        <>
          <rect x="2" y="6" width="13" height="10" rx="1.5" />
          <path d="M15 9h4l3 3v4h-7V9Z" />
          <circle cx="6.5" cy="18" r="2" />
          <circle cx="18.5" cy="18" r="2" />
        </>
      )}
      {name === "return" && (
        <>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </>
      )}
      {name === "arrow-left" && (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      )}
      {name === "close" && <path d="M6 6 18 18M18 6 6 18" />}
      {name === "sun" && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
        </>
      )}
      {name === "moon" && (
        <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
      )}
      {name === "store" && (
        <>
          <path d="M3 9 5 4h14l2 5" />
          <path d="M4 9v11h16V9" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
        </>
      )}
      {name === "box" && (
        <>
          <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
          <path d="m12 12 8-4.5M12 12v9M12 12 4 7.5" />
        </>
      )}
      {name === "plus" && <path d="M12 5v14M5 12h14" />}
      {name === "minus" && <path d="M5 12h14" />}
      {name === "trash" && (
        <>
          <path d="M4 7h16" />
          <path d="M9 7V4h6v3" />
          <path d="M6 7l1 13h10l1-13" />
        </>
      )}
      {name === "tag" && (
        <>
          <path d="M20 13 11 22l-8-8V4h10l7 9Z" />
          <circle cx="8" cy="8.5" r="1.2" />
        </>
      )}
      {name === "shield" && (
        <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
      )}
      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </>
      )}
      {name === "sparkle" && (
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      )}
      {name === "sliders" && (
        <>
          <path d="M4 7h16M4 17h16" />
          <circle cx="9" cy="7" r="2" />
          <circle cx="15" cy="17" r="2" />
        </>
      )}
    </svg>
  );
}
