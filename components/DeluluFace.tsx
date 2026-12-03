"use client";

import { useEffect, useRef, useState } from "react";

const spiral = (cx: number, cy: number) =>
  `M${cx} ${cy} A7 7 0 0 1 ${cx + 14} ${cy} A14 14 0 0 1 ${cx - 14} ${cy} A21 21 0 0 1 ${cx + 28} ${cy} A28 28 0 0 1 ${cx - 28} ${cy} A35 35 0 0 1 ${cx + 42} ${cy} A42 42 0 0 1 ${cx - 42} ${cy}`;

export type DeluluVariant = "default" | "happy" | "dizzy";

export default function DeluluFace({
  className = "",
  track = true,
  variant = "default",
}: {
  className?: string;
  track?: boolean;
  variant?: DeluluVariant;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!track || reducedMotion) {
      return;
    }

    const move = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(d, 320) / 320;
      setOff({ x: (dx / d) * 14 * k, y: (dy / d) * 10 * k });
    };

    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [track, reducedMotion]);

  const eyeOff = !track || reducedMotion ? { x: 0, y: 0 } : off;

  const O = "#5a2e1f";
  const spinClass =
    variant === "dizzy"
      ? "delulu-spiral-dizzy"
      : variant === "happy"
        ? "delulu-spiral-happy"
        : "delulu-spiral";

  // Variant eyebrows
  const leftBrow =
    variant === "happy"
      ? "M416 552 Q470 515 520 548"
      : variant === "dizzy"
        ? "M416 568 Q468 532 522 550"
        : "M418 565 Q470 535 520 558";

  const rightBrow =
    variant === "happy"
      ? "M560 548 Q610 515 664 552"
      : variant === "dizzy"
        ? "M558 552 Q612 572 664 544"
        : "M560 558 Q610 535 662 565";

  return (
    <svg
      ref={ref}
      viewBox="270 390 540 430"
      className={className}
      role="img"
      aria-label={`Delulu the cat (${variant})`}
    >
      {/* Ears */}
      <polygon
        points="362,570 392,402 505,500"
        fill="#050505"
        stroke={O}
        strokeWidth="12"
        strokeLinejoin="round"
      />
      <polygon
        points="718,570 688,402 575,500"
        fill="#050505"
        stroke={O}
        strokeWidth="12"
        strokeLinejoin="round"
      />
      {/* Bright-red inner ears */}
      <polygon
        points="396,480 402,440 458,492"
        fill="#e8222a"
        stroke="#e8222a"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <polygon
        points="684,480 678,440 622,492"
        fill="#e8222a"
        stroke="#e8222a"
        strokeWidth="8"
        strokeLinejoin="round"
      />

      {/* Head */}
      <ellipse
        cx="540"
        cy="640"
        rx="200"
        ry="150"
        fill="#050505"
        stroke={O}
        strokeWidth="12"
      />

      {/* Huge white hypnotic spiral eyes (smoothly tracking + spinning) */}
      <g
        style={{
          transform: `translate(${eyeOff.x}px, ${eyeOff.y}px)`,
          transition: "transform 0.12s ease-out",
        }}
        fill="none"
        stroke="#ffffff"
        strokeWidth="8.5"
        strokeLinecap="round"
      >
        <path d={spiral(470, 645)} className={spinClass} />
        <path d={spiral(610, 645)} className={spinClass} />
      </g>

      {/* Thin curved white eyebrows */}
      <path
        d={leftBrow}
        fill="none"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d={rightBrow}
        fill="none"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
      />

      {/* Thin brown whiskers */}
      <g stroke={O} strokeWidth="6.5" strokeLinecap="round">
        <path d="M352 638 L284 620" />
        <path d="M350 666 L282 668" />
        <path d="M356 694 L292 712" />
        <path d="M728 638 L796 620" />
        <path d="M730 666 L798 668" />
        <path d="M724 694 L788 712" />
      </g>

      {/* Red collar */}
      <path
        d="M432 772 Q540 805 648 772"
        fill="none"
        stroke="#e8222a"
        strokeWidth="24"
        strokeLinecap="round"
      />
    </svg>
  );
}
