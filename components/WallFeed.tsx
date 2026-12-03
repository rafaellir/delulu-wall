"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  BadgeCheck,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import type { PublicGoal, WallTab } from "@/lib/types";
import GoalStickerCard from "./GoalStickerCard";

const TABS: {
  id: WallTab;
  label: string;
  icon: typeof Flame;
  desc: string;
}[] = [
  {
    id: "trending",
    label: "Trending",
    icon: Flame,
    desc: "Most votes in the last 24h",
  },
  {
    id: "new",
    label: "New",
    icon: Clock,
    desc: "Freshly pinned delusions",
  },
  {
    id: "passed",
    label: "Passed",
    icon: BadgeCheck,
    desc: "Reality check passed",
  },
];

export default function WallFeed({
  tab,
  goals,
  nextOffset,
  loading,
  loadingMore,
  error,
  onTabChange,
  onRetry,
  onLoadMore,
  onVoted,
  onReported,
}: {
  tab: WallTab;
  goals: PublicGoal[];
  nextOffset: number | null;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  onTabChange: (tab: WallTab) => void;
  onRetry: () => void;
  onLoadMore: () => void;
  onVoted: (goalId: string, newVotes: number) => void;
  onReported: (goalId: string, hidden: boolean) => void;
}) {
  const prefersReduced = useReducedMotion();
  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0];

  return (
    <section
      id="wall"
      aria-label="Community Delulu Wall"
      className="mx-auto mt-16 w-full max-w-6xl"
    >
      {/* Wall header & tabs */}
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#ff7ab0]">
            The Sticker Wall
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-[#fff3d6] sm:text-3xl">
            {activeMeta.desc}
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Sort goals"
          className="sticker-pill inline-flex w-full rounded-full bg-[#12104a]/90 p-1.5 sm:w-auto"
        >
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition sm:flex-initial ${
                  active
                    ? "text-[#07060f]"
                    : "text-[#fff3d6]/75 hover:text-[#fff3d6]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "wall-tab-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-[#ffd23f]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div
          role="alert"
          className="sticker-card mx-auto flex max-w-lg flex-col items-center rounded-[24px] bg-[#12104a] p-8 text-center"
        >
          <AlertTriangle
            className="h-9 w-9 text-[#ffd23f]"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-xl font-bold text-[#fff3d6]">{error}</h3>
          <p className="mt-1 text-sm text-[#fff3d6]/75">
            Even Delulu trips over cosmic wires sometimes.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="sticker-pill mt-5 inline-flex items-center gap-2 rounded-full bg-[#ff7ab0] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#07060f]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Skeleton loading state */}
      {loading && (
        <div
          aria-busy="true"
          aria-label="Loading goals"
          className="columns-1 gap-6 md:columns-2 xl:columns-3"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="sticker-card mb-6 break-inside-avoid rounded-[24px] bg-[#12104a]/70 p-6 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[#5b2f9e]/40" />
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-[#fff3d6]/15" />
                  <div className="h-2.5 w-14 rounded bg-[#fff3d6]/10" />
                </div>
              </div>
              <div className="my-6 space-y-2.5">
                <div className="h-5 w-11/12 rounded bg-[#fff3d6]/15" />
                <div className="h-5 w-7/12 rounded bg-[#fff3d6]/15" />
              </div>
              <div className="h-10 w-full rounded-xl bg-[#07060f]/40" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && goals.length === 0 && (
        <div className="sticker-card mx-auto flex max-w-lg flex-col items-center rounded-[24px] bg-[#12104a]/90 p-10 text-center">
          <Sparkles className="h-9 w-9 text-[#ff7ab0]" aria-hidden="true" />
          <h3 className="mt-3 text-xl font-bold text-[#fff3d6]">
            No goals in this corner of the sky yet
          </h3>
          <p className="mt-1.5 text-sm text-[#fff3d6]/75">
            Be the first to stick an unhinged dream up here.
          </p>
        </div>
      )}

      {/* Masonry grid */}
      {!loading && !error && goals.length > 0 && (
        <>
          <div className="columns-1 gap-5 md:columns-2 md:gap-6 xl:columns-3">
            <AnimatePresence mode="popLayout">
              {goals.map((goal, idx) => (
                <div key={goal.id} className="mb-5 break-inside-avoid px-2 py-2 sm:mb-6">
                  <GoalStickerCard
                    goal={goal}
                    index={idx}
                    onVoted={onVoted}
                    onReported={onReported}
                  />
                </div>
              ))}
            </AnimatePresence>
          </div>

          {nextOffset !== null && (
            <div className="mt-8 flex justify-center">
              <motion.button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                className="sticker-pill inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#12104a] px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6] transition hover:bg-[#5b2f9e]"
              >
                {loadingMore ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Load more goals</span>
                )}
              </motion.button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
