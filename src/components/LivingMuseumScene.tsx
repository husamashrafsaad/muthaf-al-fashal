"use client";

import { useEffect, useRef } from "react";
import { VIGNETTE_META, type VignetteKey } from "./CommunalBackdrop";

/**
 * Ambient/corner architectural illustration with optional subtle scroll drift
 * and gentle daylight breathing. Disabled automatically under prefers-reduced-motion.
 */
export function LivingVignette({
  vignette,
  className = "",
  imgClassName = "",
  flipX = false,
  eager = false,
  parallax = 0,
  breathe = true,
}: {
  vignette: VignetteKey;
  className?: string;
  imgClassName?: string;
  flipX?: boolean;
  eager?: boolean;
  parallax?: number;
  breathe?: boolean;
}) {
  const meta = VIGNETTE_META[vignette];
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parallax) return;
    const node = containerRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const centerRatio = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      const offset = clamped * parallax;
      node.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [parallax]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-0 will-change-transform ${className}`}
    >
      <img
        src={meta.src}
        alt=""
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        className={`h-auto w-full object-contain ${
          breathe ? "living-vignette-float" : ""
        } ${flipX ? "-scale-x-100" : ""} ${imgClassName}`}
      />
    </div>
  );
}

/**
 * Unlabelled informal architectural vignette placed in open corners and pauses
 * without formal exhibit captions or framing rules.
 */
export function MuseumScenePlate({
  vignette,
  className = "",
  imgClassName = "",
  maxWidthClass = "max-w-[380px]",
  breathe = true,
  eager = false,
  align = "center",
  flipX = false,
}: {
  vignette: VignetteKey;
  className?: string;
  imgClassName?: string;
  maxWidthClass?: string;
  breathe?: boolean;
  eager?: boolean;
  align?: "start" | "center" | "end";
  flipX?: boolean;
}) {
  const meta = VIGNETTE_META[vignette];

  const alignClass =
    align === "start"
      ? "items-start"
      : align === "end"
        ? "items-end"
        : "items-center";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex flex-col ${alignClass} ${className}`}
    >
      <div
        className={`relative w-full ${maxWidthClass} ${
          breathe ? "living-vignette-float" : ""
        }`}
      >
        <img
          src={meta.src}
          alt=""
          decoding="async"
          loading={eager ? "eager" : "lazy"}
          draggable={false}
          className={`mx-auto h-auto w-full object-contain transition-transform duration-700 ease-out ${
            flipX ? "-scale-x-100" : ""
          } ${imgClassName}`}
        />
      </div>
    </div>
  );
}
