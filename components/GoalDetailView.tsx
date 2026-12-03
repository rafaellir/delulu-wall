"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Copy,
  Download,
  Flame,
  Share2,
} from "lucide-react";
import { firePassedConfetti, fireVoteConfetti } from "@/lib/confetti";
import {
  formatRelativeTime,
  getDeluluVariant,
  THEME_META,
} from "@/lib/delulu";
import { getManageToken } from "@/lib/manageTokens";
import type { PublicGoal } from "@/lib/types";
import DeluluFace from "./DeluluFace";
import DeluluMeter from "./DeluluMeter";
import NightSkyBackdrop from "./NightSkyBackdrop";
import RealityStamp from "./RealityStamp";
import SiteFooter from "./SiteFooter";

export default function GoalDetailView({
  initialGoal,
}: {
  initialGoal: PublicGoal;
}) {
  const prefersReduced = useReducedMotion();
  const voteBtnRef = useRef<HTMLButtonElement>(null);

  const [goal, setGoal] = useState<PublicGoal>(initialGoal);
  const manageToken = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("storage", onStoreChange);
      return () => window.removeEventListener("storage", onStoreChange);
    },
    () => getManageToken(initialGoal.id),
    () => null
  );
  const [voting, setVoting] = useState(false);
  const [passing, setPassing] = useState(false);
  const [justPassed, setJustPassed] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const meta = THEME_META[goal.theme] ?? THEME_META.dusk;
  const isPaper = goal.theme === "paper";
  const variant = getDeluluVariant(goal.votes, goal.status);

  async function handleVote() {
    if (voting || goal.viewerHasVoted) return;
    setVoting(true);
    try {
      const res = await fetch(`/api/goals/${goal.id}/vote`, { method: "POST" });
      const data = (await res.json()) as {
        voted?: boolean;
        votes?: number;
        error?: string;
      };
      if (res.ok && typeof data.votes === "number") {
        if (data.voted) {
          fireVoteConfetti(voteBtnRef.current);
        }
        setGoal((prev) => ({
          ...prev,
          votes: data.votes ?? prev.votes,
          viewerHasVoted: true,
        }));
      }
    } finally {
      setVoting(false);
    }
  }

  async function handleMarkPassed() {
    if (!manageToken || passing || goal.status === "passed") return;
    setPassing(true);
    setStatusError(null);
    try {
      const res = await fetch(`/api/goals/${goal.id}/pass`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ manageToken }),
      });
      const data = (await res.json()) as {
        goal?: PublicGoal;
        error?: string;
      };
      if (!res.ok || !data.goal) {
        setStatusError(data.error ?? "Could not mark as achieved.");
        return;
      }
      setGoal((prev) => ({
        ...prev,
        status: "passed",
        passedAt: data.goal?.passedAt ?? new Date().toISOString(),
      }));
      setJustPassed(true);
      if (!prefersReduced) {
        setShaking(true);
        setTimeout(() => setShaking(false), 380);
      }
      firePassedConfetti();
    } catch {
      setStatusError("Network error. Please try again.");
    } finally {
      setPassing(false);
    }
  }

  function getShareUrl() {
    if (typeof window === "undefined") return `/g/${goal.id}`;
    return `${window.location.origin}/g/${goal.id}`;
  }

  function handleShareOnX() {
    const shareUrl = getShareUrl();
    const text =
      goal.status === "passed"
        ? `Reality Check Passed: "${goal.text}"`
        : `My delulu goal: "${goal.text}" — vote on how delulu it is`;
    const intentUrl = `https://x.com/intent/post?text=${encodeURIComponent(
      text
    )}&url=${encodeURIComponent(shareUrl)}`;
    window.open(intentUrl, "_blank", "noopener,noreferrer");
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  }

  function handleDownloadPng() {
    const link = document.createElement("a");
    link.href = `/api/og/${goal.id}?format=square`;
    link.download = `delulu-goal-${goal.id.slice(0, 8)}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div
      className={`relative min-h-screen flex flex-col ${
        shaking ? "animate-stamp-shake" : ""
      }`}
    >
      <NightSkyBackdrop />

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between px-4 pt-6 sm:px-6">
        <Link
          href="/"
          className="sticker-pill inline-flex items-center gap-2 rounded-full bg-[#12104a]/90 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6] transition hover:bg-[#5b2f9e]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Wall</span>
        </Link>

        <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#ff7ab0]">
          Goal Sticker
        </span>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        {/* Large showcase sticker card */}
        <motion.article
          initial={prefersReduced ? false : { opacity: 0, y: 18, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: -1 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className={`sticker-card relative overflow-hidden rounded-[30px] p-6 sm:p-10 ${meta.bgClass} ${meta.textClass}`}
        >
          <div
            aria-hidden="true"
            className="paper-grain pointer-events-none absolute inset-0 rounded-[27px]"
          />
          <div className="relative z-10">
          {/* Top row */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#5a2e1f] bg-[#07060f] shadow-[0_4px_0_rgba(90,46,31,0.85)]">
                <DeluluFace track variant={variant} className="h-13 w-13" />
              </div>
              <div>
                <p className="font-mono text-sm font-bold">
                  {goal.handle || "@anon_dreamer"}
                </p>
                <p className={`font-mono text-xs ${meta.mutedClass}`}>
                  Pinned {formatRelativeTime(goal.createdAt)}
                </p>
              </div>
            </div>

            {goal.status === "passed" && (
              <RealityStamp justPassed={justPassed} size="lg" />
            )}
          </div>

          {/* Goal headline */}
          <h1 className="my-8 text-3xl font-extrabold tracking-[-0.03em] leading-[1.1] break-words sm:text-5xl">
            {goal.text}
          </h1>

          {/* Delulu level gauge */}
          <div className="mb-8">
            <DeluluMeter
              votes={goal.votes}
              status={goal.status}
              theme={goal.theme}
            />
          </div>

          {/* Primary actions */}
          <div className="flex flex-wrap items-center gap-3">
            <motion.button
              ref={voteBtnRef}
              type="button"
              onClick={handleVote}
              disabled={voting}
              whileTap={prefersReduced ? undefined : { scale: 0.93 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              aria-pressed={goal.viewerHasVoted}
              className={`sticker-pill inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2 font-mono text-xs font-bold transition sm:text-sm ${
                goal.viewerHasVoted
                  ? "bg-[#ff7ab0] text-[#07060f]"
                  : isPaper
                    ? "bg-[#12104a] text-[#fff3d6] hover:bg-[#5b2f9e]"
                    : "bg-[#fff3d6] text-[#07060f] hover:bg-[#ffd23f]"
              }`}
            >
              <Flame
                className={`h-4 w-4 ${
                  goal.viewerHasVoted ? "fill-[#07060f]" : ""
                }`}
                aria-hidden="true"
              />
              <span>{goal.viewerHasVoted ? "Delulu'd" : "Vote So Delulu"}</span>
              <span className="rounded-full bg-[#07060f]/15 px-2 py-0.5 text-xs tabular-nums">
                {goal.votes}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={handleShareOnX}
              className="sticker-pill inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#07060f] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6] transition hover:bg-[#5b2f9e]"
            >
              <Share2 className="h-4 w-4 text-[#ff7ab0]" aria-hidden="true" />
              <span>Share on X</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                isPaper
                  ? "border-[#5a2e1f] bg-[#fff3d6]/80 text-[#5a2e1f] hover:bg-[#ffd23f]/50"
                  : "border-[#fff3d6]/30 bg-[#07060f]/50 text-[#fff3d6] hover:border-[#ffd23f] hover:text-[#ffd23f]"
              }`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex min-h-[46px] items-center gap-2 rounded-full border-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition ${
                isPaper
                  ? "border-[#5a2e1f] bg-[#fff3d6]/80 text-[#5a2e1f] hover:bg-[#ffd23f]/50"
                  : "border-[#fff3d6]/30 bg-[#07060f]/50 text-[#fff3d6] hover:border-[#ff7ab0] hover:text-[#ff7ab0]"
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#ffd23f]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Author-only Mark as Achieved panel */}
          {manageToken && goal.status !== "passed" && (
            <div className="mt-7 rounded-2xl border-2 border-dashed border-[#ffd23f]/70 bg-[#07060f]/60 p-4 text-[#fff3d6]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ffd23f]">
                    Author Control Unlocked
                  </p>
                  <p className="mt-0.5 text-sm text-[#fff3d6]/80">
                    Actually pulled it off? Slam the Reality Check Passed stamp.
                  </p>
                </div>
                <motion.button
                  type="button"
                  onClick={handleMarkPassed}
                  disabled={passing}
                  whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                  className="sticker-pill inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#e8222a] px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6] transition hover:bg-[#ffd23f] hover:text-[#07060f]"
                >
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{passing ? "Stamping..." : "Mark as achieved"}</span>
                </motion.button>
              </div>
              {statusError && (
                <p className="mt-2 font-mono text-xs text-[#ff7ab0]">
                  {statusError}
                </p>
              )}
            </div>
          )}
          </div>
        </motion.article>
      </main>

      <SiteFooter />
    </div>
  );
}
