"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
import type { GoalListResponse, PublicGoal, WallTab } from "@/lib/types";
import DeluluFace from "./DeluluFace";
import GoalComposer from "./GoalComposer";
import NightSkyBackdrop from "./NightSkyBackdrop";
import SiteFooter from "./SiteFooter";
import WallFeed from "./WallFeed";

export default function HomeClient({
  initialData,
  initialError = null,
}: {
  initialData: GoalListResponse;
  initialError?: string | null;
}) {
  const [tab, setTab] = useState<WallTab>("trending");
  const [goals, setGoals] = useState<PublicGoal[]>(initialData.goals);
  const [nextOffset, setNextOffset] = useState<number | null>(
    initialData.nextOffset
  );
  const [totalGoals, setTotalGoals] = useState<number>(initialData.total);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const fetchTab = useCallback(async (targetTab: WallTab) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/goals?tab=${targetTab}&limit=12&offset=0`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load wall");
      const data = (await res.json()) as GoalListResponse;
      setGoals(data.goals);
      setNextOffset(data.nextOffset);
      if (targetTab !== "passed") {
        setTotalGoals(data.total);
      }
    } catch {
      setError("Delulu couldn't reach the wall right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleTabChange(nextTab: WallTab) {
    if (nextTab === tab && !error) return;
    setTab(nextTab);
    void fetchTab(nextTab);
  }

  async function handleCreated(goal: PublicGoal) {
    setTotalGoals((n) => n + 1);
    setTab("new");
    setError(null);
    setLoading(false);
    // Fetch fresh "new" list and guarantee the newly created sticker is at index 0
    try {
      const res = await fetch("/api/goals?tab=new&limit=12&offset=0", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as GoalListResponse;
        const merged = [goal, ...data.goals.filter((g) => g.id !== goal.id)];
        setGoals(merged);
        setNextOffset(data.nextOffset);
        return;
      }
    } catch {
      // Fallback to prepending locally
    }
    setGoals((prev) => [goal, ...prev.filter((g) => g.id !== goal.id)]);
  }

  async function handleLoadMore() {
    if (nextOffset === null || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(
        `/api/goals?tab=${tab}&limit=12&offset=${nextOffset}`,
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error("Failed to load more");
      const data = (await res.json()) as GoalListResponse;
      setGoals((prev) => {
        const seen = new Set(prev.map((g) => g.id));
        const merged = [...prev];
        for (const item of data.goals) {
          if (!seen.has(item.id)) merged.push(item);
        }
        return merged;
      });
      setNextOffset(data.nextOffset);
    } catch {
      setError("Could not load more goals.");
    } finally {
      setLoadingMore(false);
    }
  }

  function handleVoted(goalId: string, newVotes: number) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              votes: newVotes,
              recentVotes24h: g.viewerHasVoted
                ? g.recentVotes24h
                : g.recentVotes24h + 1,
              viewerHasVoted: true,
            }
          : g
      )
    );
  }

  function handleReported(goalId: string, hidden: boolean) {
    if (!hidden) return;
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <NightSkyBackdrop />

      {/* Minimal top header */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="sticker-pill inline-flex items-center gap-2.5 rounded-full bg-[#12104a]/90 py-1.5 pr-4 pl-2 transition hover:bg-[#5b2f9e]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#5a2e1f] bg-[#07060f]">
            <DeluluFace track={false} className="h-6 w-6" />
          </span>
          <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#fff3d6]">
            Delulu Wall
          </span>
        </Link>

        <a
          href="#wall"
          className="sticker-pill inline-flex items-center gap-2 rounded-full bg-[#07060f]/80 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#ffd23f] transition hover:bg-[#12104a]"
        >
          <span>{totalGoals} goals pinned</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-8 sm:px-6 sm:pt-12 lg:px-8">
        {/* Hero */}
        <section className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="relative mb-4 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="absolute h-44 w-56 rounded-full bg-[#5b2f9e]/45 blur-[48px]"
            />
            <div
              aria-hidden="true"
              className="absolute h-28 w-28 translate-x-10 -translate-y-4 rounded-full bg-[#ff7ab0]/30 blur-[36px]"
            />
            <DeluluFace
              track
              variant="default"
              className="relative h-36 w-44 drop-shadow-[0_12px_28px_rgba(7,6,15,0.85)] sm:h-44 sm:w-56"
            />
            <div className="pointer-events-none absolute -right-12 -bottom-1 rotate-12 sm:-right-14 sm:bottom-1">
              <Image
                src="/delulu/delulu.png"
                alt="Delulu sticker mascot"
                width={74}
                height={88}
                priority
                className="h-14 w-auto drop-shadow-[0_8px_16px_rgba(7,6,15,0.8)] sm:h-[88px]"
              />
            </div>
          </div>

          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#ff7ab0]/40 bg-[#12104a]/75 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ff7ab0]">
            <Sparkles className="h-3.5 w-3.5 text-[#ffd23f]" aria-hidden="true" />
            <span>Midnight Carnival Sticker Book</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-[-0.035em] leading-[0.98] text-[#fff3d6] sm:text-6xl">
            What&apos;s your most{" "}
            <span className="relative inline-block text-[#ff7ab0]">
              delulu
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 right-0 h-1.5 rounded-full bg-[#ffd23f]/80"
              />
            </span>{" "}
            goal?
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#fff3d6]/80 sm:text-lg">
            Stick your wildest ambition on the wall. The community votes on how
            delulu it is—and when you pull it off, slam the{" "}
            <span className="font-semibold text-[#ffd23f]">
              Reality Check Passed
            </span>{" "}
            stamp.
          </p>
        </section>

        {/* Submit form + live card preview */}
        <GoalComposer onCreated={handleCreated} />

        {/* Masonry wall */}
        <WallFeed
          tab={tab}
          goals={goals}
          nextOffset={nextOffset}
          loading={loading}
          loadingMore={loadingMore}
          error={error}
          onTabChange={handleTabChange}
          onRetry={() => void fetchTab(tab)}
          onLoadMore={handleLoadMore}
          onVoted={handleVoted}
          onReported={handleReported}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
