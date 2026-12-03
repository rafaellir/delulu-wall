"use client";

import { motion, useReducedMotion } from "framer-motion";
import { getDeluluLevel } from "@/lib/delulu";
import type { GoalStatus, GoalTheme } from "@/lib/types";

const SPIRAL_METER_PATH =
  "M 32 32 m 0 0 a 4 4 0 0 1 8 0 a 8 8 0 0 1 -16 0 a 12 12 0 0 1 24 0 a 16 16 0 0 1 -32 0 a 20 20 0 0 1 40 0 a 24 24 0 0 1 -48 0";

export default function DeluluMeter({
  votes,
  status,
  theme = "dusk",
  compact = false,
}: {
  votes: number;
  status: GoalStatus;
  theme?: GoalTheme;
  compact?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const { percent, label } = getDeluluLevel(votes, status);

  const isPaper = theme === "paper";
  const trackStroke = isPaper
    ? "rgba(90, 46, 31, 0.22)"
    : "rgba(255, 243, 214, 0.2)";

  const fillStroke =
    status === "passed"
      ? "#ffd23f"
      : percent >= 80
        ? "#e8222a"
        : percent >= 30
          ? "#ff7ab0"
          : isPaper
            ? "#5b2f9e"
            : "#fff3d6";

  const pillColor =
    status === "passed"
      ? isPaper
        ? "text-[#5a2e1f] bg-[#ffd23f]/45 border-[#5a2e1f]/35"
        : "text-[#ffd23f] bg-[#ffd23f]/12 border-[#ffd23f]/40"
      : percent >= 80
        ? isPaper
          ? "text-[#e8222a] bg-[#e8222a]/12 border-[#e8222a]/35"
          : "text-[#ff7ab0] bg-[#e8222a]/20 border-[#e8222a]/50"
        : isPaper
          ? "text-[#5a2e1f] bg-[#5a2e1f]/10 border-[#5a2e1f]/25"
          : "text-[#fff3d6]/90 bg-[#07060f]/40 border-[#fff3d6]/20";

  return (
    <div
      className="flex items-center gap-2.5"
      aria-label={`Delulu level ${percent} percent: ${label}`}
    >
      {/* Hypnotic spiral fill gauge */}
      <div
        className={`relative shrink-0 ${compact ? "h-9 w-9" : "h-11 w-11"}`}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible">
          <path
            d={SPIRAL_METER_PATH}
            fill="none"
            stroke={trackStroke}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <motion.path
            d={SPIRAL_METER_PATH}
            fill="none"
            stroke={fillStroke}
            strokeWidth="4.5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            initial={
              prefersReduced ? { strokeDashoffset: 100 - percent } : { strokeDashoffset: 100 }
            }
            animate={{ strokeDashoffset: 100 - percent }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 120, damping: 18 }
            }
          />
        </svg>
      </div>

      {/* Label + numeric meter */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${pillColor}`}
          >
            {label}
          </span>
          <span
            className={`font-mono text-xs font-bold tabular-nums ${
              isPaper ? "text-[#5a2e1f]" : "text-[#fff3d6]/85"
            }`}
          >
            {percent}%
          </span>
        </div>
        {/* Linear micro bar for instant scan */}
        <div
          className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${
            isPaper ? "bg-[#5a2e1f]/15" : "bg-[#07060f]/45"
          }`}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: fillStroke }}
            initial={prefersReduced ? { width: `${percent}%` } : { width: "0%" }}
            animate={{ width: `${percent}%` }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 130, damping: 20 }
            }
          />
        </div>
      </div>
    </div>
  );
}
