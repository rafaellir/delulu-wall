"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Flag,
  Flame,
  Share2,
} from "lucide-react";
import {
  formatRelativeTime,
  getDeluluVariant,
  getStickerRotation,
  THEME_META,
} from "@/lib/delulu";
import { fireVoteConfetti } from "@/lib/confetti";
import type { PublicGoal } from "@/lib/types";
import DeluluFace from "./DeluluFace";
import DeluluMeter from "./DeluluMeter";
import RealityStamp from "./RealityStamp";

interface GoalStickerCardProps {
  goal: PublicGoal;
  index?: number;
  preview?: boolean;
  onVoted?: (goalId: string, newVotes: number) => void;
  onReported?: (goalId: string, hidden: boolean) => void;
}

export default function GoalStickerCard({
  goal,
  index = 0,
  preview = false,
  onVoted,
  onReported,
}: GoalStickerCardProps) {
  const prefersReduced = useReducedMotion();
  const voteBtnRef = useRef<HTMLButtonElement>(null);

  const [voting, setVoting] = useState(false);
  const [voteNote, setVoteNote] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const [reportState, setReportState] = useState<
    "idle" | "confirm" | "done"
  >("idle");
  const [copiedLink, setCopiedLink] = useState(false);

  const meta = THEME_META[goal.theme] ?? THEME_META.dusk;
  const isPaper = goal.theme === "paper";
  const baseTilt = getStickerRotation(goal.id);
  const variant = getDeluluVariant(goal.votes, goal.status);
  const isShort = goal.text.length <= 58;

  async function handleVote() {
    if (preview || voting) return;
    if (goal.viewerHasVoted) {
      setVoteNote("Already voted");
      setTimeout(() => setVoteNote(null), 1600);
      return;
    }

    setVoting(true);
    try {
      const res = await fetch(`/api/goals/${goal.id}/vote`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        voted?: boolean;
        votes?: number;
        error?: string;
      };

      if (!res.ok) {
        setVoteNote(data.error ?? "Try again");
        setTimeout(() => setVoteNote(null), 2000);
        return;
      }

      if (data.voted) {
        fireVoteConfetti(voteBtnRef.current);
      } else {
        setVoteNote("Already voted");
        setTimeout(() => setVoteNote(null), 1600);
      }

      if (typeof data.votes === "number") {
        onVoted?.(goal.id, data.votes);
      }
    } catch {
      setVoteNote("Offline");
      setTimeout(() => setVoteNote(null), 1800);
    } finally {
      setVoting(false);
    }
  }

  async function handleShareQuick() {
    if (preview) return;
    const url = `${window.location.origin}/g/${goal.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Delulu Wall",
          text: `"${goal.text}" — rate how delulu this is`,
          url,
        });
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore
    }
  }

  async function handleReport() {
    if (preview || reporting || reportState === "done") return;
    if (reportState === "idle") {
      setReportState("confirm");
      setTimeout(() => {
        setReportState((cur) => (cur === "confirm" ? "idle" : cur));
      }, 4000);
      return;
    }

    setReporting(true);
    try {
      const res = await fetch(`/api/goals/${goal.id}/report`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        status?: string;
      };
      if (res.ok) {
        setReportState("done");
        onReported?.(goal.id, data.status === "hidden");
      }
    } finally {
      setReporting(false);
    }
  }

  return (
    <motion.article
      layout={!prefersReduced && !preview}
      initial={
        prefersReduced || preview
          ? false
          : { opacity: 0, y: 20, rotate: baseTilt * 1.3 }
      }
      animate={{ opacity: 1, y: 0, rotate: baseTilt }}
      whileHover={
        prefersReduced || preview
          ? undefined
          : { y: -6, rotate: 0, scale: 1.014 }
      }
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 24,
        delay: preview ? 0 : Math.min(index * 0.04, 0.28),
      }}
      className={`sticker-card relative flex flex-col justify-between overflow-hidden rounded-[24px] p-5 sm:p-6 ${meta.bgClass} ${meta.textClass}`}
    >
      {/* Paper grain texture overlay (separate layer so card gradient stays intact) */}
      <div
        aria-hidden="true"
        className="paper-grain pointer-events-none absolute inset-0 rounded-[21px]"
      />
      {/* Top glossy sticker highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1.5 h-3 rounded-full bg-white/15 blur-[2px]"
      />

      {/* Card header: Delulu reaction + author + report */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#5a2e1f] ${
              isPaper
                ? "bg-[#12104a]"
                : "bg-[#07060f]/85 ring-1 ring-[#fff3d6]/12"
            } shadow-[0_3px_0_rgba(90,46,31,0.85)]`}
          >
            <DeluluFace
              track={false}
              variant={variant}
              className="h-9 w-9"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate font-mono text-xs font-semibold tracking-tight">
              {goal.handle || "@anon_dreamer"}
            </p>
            <p className={`font-mono text-[11px] ${meta.mutedClass}`}>
              {preview ? "Live preview" : formatRelativeTime(goal.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!preview && (
            <button
              type="button"
              onClick={handleReport}
              disabled={reporting || reportState === "done"}
              title={
                reportState === "confirm"
                  ? "Click again to report goal"
                  : reportState === "done"
                    ? "Reported"
                    : "Report goal"
              }
              aria-label={
                reportState === "confirm"
                  ? "Confirm report goal"
                  : "Report goal"
              }
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition ${
                reportState === "confirm"
                  ? "border-[#e8222a] bg-[#e8222a] text-[#fff3d6]"
                  : reportState === "done"
                    ? "border-transparent opacity-50"
                    : isPaper
                      ? "border-[#5a2e1f]/25 text-[#5a2e1f]/75 hover:border-[#e8222a] hover:text-[#e8222a]"
                      : "border-[#fff3d6]/20 text-[#fff3d6]/65 hover:border-[#ff7ab0] hover:text-[#ff7ab0]"
              }`}
            >
              <Flag className="h-3 w-3" aria-hidden="true" />
              {reportState === "confirm"
                ? "Confirm?"
                : reportState === "done"
                  ? "Sent"
                  : null}
            </button>
          )}
        </div>
      </div>

      {/* Reality Check Passed stamp */}
      {goal.status === "passed" && (
        <div className="relative z-20 mt-3 -mb-1 flex justify-end">
          <RealityStamp size="md" />
        </div>
      )}

      {/* Goal text */}
      <div className="relative z-10 my-4">
        {preview ? (
          <p
            className={`font-bold tracking-[-0.025em] break-words ${
              isShort
                ? "text-[1.4rem] leading-[1.16] sm:text-[1.6rem]"
                : "text-[1.125rem] leading-[1.24] sm:text-[1.25rem]"
            }`}
          >
            {goal.text || "Your wildly ambitious goal shows up here..."}
          </p>
        ) : (
          <Link
            href={`/g/${goal.id}`}
            className="group block rounded-lg focus-visible:outline-none"
          >
            <p
              className={`font-bold tracking-[-0.025em] break-words transition-opacity group-hover:opacity-90 ${
                isShort
                  ? "text-[1.4rem] leading-[1.16] sm:text-[1.6rem]"
                  : "text-[1.125rem] leading-[1.24] sm:text-[1.25rem]"
              }`}
            >
              {goal.text}
            </p>
          </Link>
        )}
      </div>

      {/* Delulu Level spiral meter */}
      <div className="relative z-10 mb-4">
        <DeluluMeter
          votes={goal.votes}
          status={goal.status}
          theme={goal.theme}
          compact
        />
      </div>

      {/* Bottom bar: Vote + Share + Open Card */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
        <div className="relative flex items-center gap-2">
          <motion.button
            ref={voteBtnRef}
            type="button"
            disabled={preview || voting}
            onClick={handleVote}
            whileTap={prefersReduced || preview ? undefined : { scale: 0.92 }}
            transition={{ type: "spring", stiffness: 540, damping: 22 }}
            aria-pressed={goal.viewerHasVoted}
            aria-label={
              goal.viewerHasVoted
                ? `Voted delulu, ${goal.votes} votes`
                : `Vote delulu, currently ${goal.votes} votes`
            }
            className={`sticker-pill inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs font-bold transition ${
              goal.viewerHasVoted
                ? "bg-[#ff7ab0] text-[#07060f]"
                : isPaper
                  ? "bg-[#12104a] text-[#fff3d6] hover:bg-[#5b2f9e]"
                  : "bg-[#fff3d6] text-[#07060f] hover:bg-[#ffd23f]"
            } disabled:cursor-default disabled:opacity-90`}
          >
            <Flame
              className={`h-4 w-4 ${
                goal.viewerHasVoted ? "fill-[#07060f]" : ""
              }`}
              aria-hidden="true"
            />
            <span>{goal.viewerHasVoted ? "Delulu'd" : "So Delulu"}</span>
            <motion.span
              key={goal.votes}
              initial={prefersReduced ? false : { y: -6, opacity: 0.4 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                goal.viewerHasVoted
                  ? "bg-[#07060f]/15 text-[#07060f]"
                  : isPaper
                    ? "bg-[#fff3d6]/15 text-[#fff3d6]"
                    : "bg-[#07060f]/12 text-[#07060f]"
              }`}
            >
              {goal.votes}
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {voteNote && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="font-mono text-[11px] font-semibold text-[#ffd23f]"
              >
                {voteNote}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {preview ? (
            <span
              className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${meta.mutedClass}`}
            >
              1080px PNG Ready
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={handleShareQuick}
                aria-label="Share goal link"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border-2 transition ${
                  isPaper
                    ? "border-[#5a2e1f]/35 bg-[#fff3d6]/70 text-[#5a2e1f] hover:border-[#5a2e1f] hover:bg-[#ffd23f]/40"
                    : "border-[#fff3d6]/25 bg-[#07060f]/45 text-[#fff3d6] hover:border-[#ff7ab0] hover:text-[#ff7ab0]"
                }`}
              >
                {copiedLink ? (
                  <Check className="h-4 w-4 text-[#ffd23f]" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <Link
                href={`/g/${goal.id}`}
                aria-label="Open full shareable goal card"
                className={`inline-flex h-10 whitespace-nowrap items-center gap-1 rounded-full border-2 px-2.5 font-mono text-[11px] font-bold uppercase tracking-wider transition ${
                  isPaper
                    ? "border-[#5a2e1f]/35 bg-[#fff3d6]/70 text-[#5a2e1f] hover:border-[#5a2e1f] hover:bg-[#ffd23f]/40"
                    : "border-[#fff3d6]/25 bg-[#07060f]/45 text-[#fff3d6] hover:border-[#ffd23f] hover:text-[#ffd23f]"
                }`}
              >
                <span>Card</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}
