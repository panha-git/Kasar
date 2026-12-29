"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./WinterLayersBanner.module.css";

const WINTER_PRODUCTS = [
  {
    src: "/images/winter-white-puffer.png",
    alt: "White insulated puffer jacket",
    className: styles.whitePuffer,
  },
  {
    src: "/images/winter-brown-gloves.png",
    alt: "Pair of brown knit winter gloves",
    className: styles.brownGloves,
  },
  {
    src: "/images/winter-leopard-earmuffs.png",
    alt: "Leopard-print plush earmuffs",
    className: styles.leopardEarmuffs,
  },
  {
    src: "/images/winter-grey-puffer.png",
    alt: "Grey hooded puffer jacket",
    className: styles.greyPuffer,
  },
  {
    src: "/images/winter-burgundy-coat.png",
    alt: "Burgundy belted coat with fur collar",
    className: styles.burgundyCoat,
  },
  {
    src: "/images/winter-fairisle-sweater.png",
    alt: "Patterned cream and navy turtleneck sweater",
    className: styles.patternedSweater,
  },
  {
    src: "/images/winter-black-beanie.png",
    alt: "Black ribbed knit beanie",
    className: styles.blackBeanie,
  },
  {
    src: "/images/winter-camel-coat.png",
    alt: "Tailored camel wool overcoat",
    className: styles.camelCoat,
  },
  {
    src: "/images/winter-camel-sliver.png",
    alt: "Edge of tailored camel coat",
    className: styles.camelSliver,
  },
  {
    src: "/images/winter-brown-turtleneck.png",
    alt: "Folded flecked brown knit turtleneck sweater",
    className: styles.brownTurtleneck,
  },
  {
    src: "/images/winter-beige-beanie.png",
    alt: "Beige ribbed knit beanie",
    className: styles.beigeBeanie,
  },
  {
    src: "/images/winter-navy-quarterzip.png",
    alt: "Folded navy quarter-zip sweater",
    className: styles.navyQuarterZip,
  },
] as const;

function ProductPanel({
  panelClass,
  decorative = false,
}: {
  panelClass: string;
  decorative?: boolean;
}) {
  return (
    <div
      className={`${styles.loopPanel} ${panelClass}`}
      aria-hidden={decorative || undefined}
    >
      {WINTER_PRODUCTS.map((item) => (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={item.src}
          src={item.src}
          alt={decorative ? "" : item.alt}
          className={`${styles.productItem} ${item.className}`}
          loading="lazy"
          draggable={false}
        />
      ))}
    </div>
  );
}

/**
 * Continuous left-to-right seamless looping Winter Layers banner.
 * - Uses GPU-composited translate3d via requestAnimationFrame (zero React re-renders per frame).
 * - Play/Pause button toggles continuous horizontal loop rotation.
 * - Left/Right arrow buttons smoothly step & steer the loop direction.
 */
export function WinterLayersBanner() {
  const [isPlaying, setIsPlaying] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  // Continuous offset in [0, 100) percent of banner width
  const offsetRef = useRef(0);
  // +1 = glides left-to-right, -1 = glides right-to-left
  const directionRef = useRef<1 | -1>(1);
  // Smooth spring nudge remaining from arrow clicks (percent)
  const nudgeRemainingRef = useRef(0);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  // Respect prefers-reduced-motion on mount
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      playingRef.current = false;
      Promise.resolve().then(() => setIsPlaying(false));
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    // Gentle luxury editorial glide speed (~3.2% of banner width per second => ~31s full loop)
    const BASE_SPEED_PCT_PER_SEC = 3.2;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      let delta = 0;
      if (playingRef.current) {
        delta += directionRef.current * BASE_SPEED_PCT_PER_SEC * dt;
      }

      if (Math.abs(nudgeRemainingRef.current) > 0.02) {
        const step = nudgeRemainingRef.current * Math.min(1, dt * 8.5);
        delta += step;
        nudgeRemainingRef.current -= step;
      } else {
        nudgeRemainingRef.current = 0;
      }

      if (delta !== 0) {
        let next = (offsetRef.current + delta) % 100;
        if (next < 0) next += 100;
        offsetRef.current = next;
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${next}%, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const stepLeft = useCallback(() => {
    directionRef.current = -1;
    nudgeRemainingRef.current -= 26;
  }, []);

  const stepRight = useCallback(() => {
    directionRef.current = 1;
    nudgeRemainingRef.current += 26;
  }, []);

  return (
    <section
      className={`wrap ${styles.outer}`}
      aria-roledescription="carousel"
      aria-label="Winter layers promotion"
    >
      <div
        className={styles.banner}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") stepLeft();
          if (e.key === "ArrowRight") stepRight();
        }}
      >
        <div className={styles.paperTexture} aria-hidden="true" />

        {/* 3 seamless tiled panels (-100%, 0%, +100%) for infinite left-to-right / right-to-left rotation */}
        <div ref={trackRef} className={styles.loopTrack}>
          <ProductPanel panelClass={styles.panelPrev} decorative />
          <ProductPanel panelClass={styles.panelCurr} />
          <ProductPanel panelClass={styles.panelNext} decorative />
        </div>

        <div className={styles.copyBlock}>
          <h2 className={styles.headline}>
            Winter layers to stay warm:
            <br />
            coats, sweaters &amp; more
          </h2>
          <p className={styles.offer}>30-65% OFF</p>
        </div>

        <Link href="/winter-essentials" className={styles.shopBtn}>
          Shop now
        </Link>

        <button
          type="button"
          className={`${styles.arrowBtn} ${styles.arrowLeft}`}
          onClick={stepLeft}
          aria-label="Rotate banner left"
        >
          <svg
            className={styles.arrowIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          className={`${styles.arrowBtn} ${styles.arrowRight}`}
          onClick={stepRight}
          aria-label="Rotate banner right"
        >
          <svg
            className={styles.arrowIcon}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        <button
          type="button"
          className={styles.playBtn}
          onClick={() => setIsPlaying((p) => !p)}
          aria-pressed={!isPlaying}
          aria-label={isPlaying ? "Pause banner rotation" : "Play banner rotation"}
        >
          {isPlaying ? (
            <svg
              className={styles.playIcon}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg
              className={styles.playIcon}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="7 5 19 12 7 19 7 5" />
            </svg>
          )}
        </button>
      </div>
    </section>
  );
}
