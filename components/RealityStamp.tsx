"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function RealityStamp({
  justPassed = false,
  size = "md",
}: {
  justPassed?: boolean;
  size?: "md" | "lg";
}) {
  const prefersReduced = useReducedMotion();
  const isLg = size === "lg";

  return (
    <motion.div
      initial={
        prefersReduced
          ? false
          : justPassed
            ? { scale: 2.35, opacity: 0, rotate: -20 }
            : { scale: 0.92, opacity: 0, rotate: -10 }
      }
      animate={{ scale: 1, opacity: 1, rotate: -7 }}
      transition={
        prefersReduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 430, damping: 18 }
      }
      className={`pointer-events-none select-none inline-flex items-center gap-1.5 rounded-xl border-[3px] border-[#e8222a] bg-[#07060f]/88 px-3 py-1.5 shadow-[0_6px_0_rgba(90,46,31,0.85)] backdrop-blur-xs ${
        isLg ? "px-4 py-2" : ""
      }`}
      aria-label="Reality Check Passed"
    >
      <span className="flex items-center gap-1.5 rounded-md border border-[#e8222a]/55 px-2 py-0.5">
        <Sparkles
          className={`${isLg ? "h-4 w-4" : "h-3.5 w-3.5"} text-[#ffd23f]`}
          aria-hidden="true"
        />
        <span
          className={`font-mono font-extrabold uppercase tracking-[0.14em] text-[#e8222a] ${
            isLg ? "text-xs sm:text-sm" : "text-[10px]"
          }`}
        >
          Reality Check Passed
        </span>
      </span>
    </motion.div>
  );
}
