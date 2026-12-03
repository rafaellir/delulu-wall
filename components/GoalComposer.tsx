"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { THEME_META } from "@/lib/delulu";
import { saveManageToken } from "@/lib/manageTokens";
import { validateGoalSubmission } from "@/lib/moderation";
import type { GoalTheme, PublicGoal } from "@/lib/types";
import GoalStickerCard from "./GoalStickerCard";

const THEMES: GoalTheme[] = ["dusk", "cosmic", "paper"];

export default function GoalComposer({
  onCreated,
}: {
  onCreated: (goal: PublicGoal) => void;
}) {
  const prefersReduced = useReducedMotion();
  const [text, setText] = useState("");
  const [handle, setHandle] = useState("");
  const [theme, setTheme] = useState<GoalTheme>("dusk");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdGoal, setCreatedGoal] = useState<PublicGoal | null>(null);

  const charCount = text.length;
  const charTone =
    charCount >= 140
      ? "text-[#e8222a]"
      : charCount >= 115
        ? "text-[#ffd23f]"
        : "text-[#fff3d6]/65";

  const previewGoal: PublicGoal = {
    id: "preview-card-0001",
    text: text.trim() || "Become fluent in Japanese before my flight on Sunday",
    handle: handle.trim()
      ? handle.trim().startsWith("@")
        ? handle.trim()
        : `@${handle.trim()}`
      : "@you",
    theme,
    votes: 42,
    recentVotes24h: 42,
    status: "active",
    reportCount: 0,
    createdAt: new Date().toISOString(),
    passedAt: null,
    viewerHasVoted: false,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedGoal(null);

    const check = validateGoalSubmission({ text, handle, theme });
    if (!check.ok) {
      setError(check.error ?? "Please check your goal.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: check.cleanText,
          handle: check.cleanHandle,
          theme: check.theme,
        }),
      });

      const data = (await res.json()) as {
        goal?: PublicGoal;
        manageToken?: string;
        error?: string;
      };

      if (!res.ok || !data.goal) {
        setError(data.error ?? "Could not post your goal.");
        return;
      }

      if (data.manageToken) {
        saveManageToken(data.goal.id, data.manageToken);
      }

      setCreatedGoal(data.goal);
      setText("");
      onCreated(data.goal);
    } catch {
      setError("Network error while pinning your sticker. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label="Submit a delulu goal"
      className="mx-auto mt-8 w-full max-w-5xl"
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Form card */}
        <form
          onSubmit={handleSubmit}
          className="sticker-card relative overflow-hidden rounded-[26px] bg-[#12104a] bg-gradient-to-br from-[#12104a] via-[#17135a] to-[#22186e] p-5 sm:p-7 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="paper-grain pointer-events-none absolute inset-0 rounded-[23px]"
          />
          <div className="relative z-10">
          <div className="mb-4 flex items-center justify-between gap-2">
            <label
              htmlFor="goal-text"
              className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ff7ab0]"
            >
              Pin your delusion
            </label>
            <span
              className={`font-mono text-xs font-bold tabular-nums ${charTone}`}
              aria-live="polite"
            >
              {charCount}/140
            </span>
          </div>

          <textarea
            id="goal-text"
            name="text"
            rows={3}
            maxLength={140}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Run a marathon without training, launch my app by Friday..."
            className="w-full resize-none rounded-2xl border-2 border-[#5a2e1f] bg-[#07060f]/80 px-4 py-3.5 text-base font-medium text-[#fff3d6] placeholder:text-[#fff3d6]/40 focus:border-[#ff7ab0] focus:outline-none sm:text-lg"
            required
          />

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Optional handle */}
            <div>
              <label
                htmlFor="goal-handle"
                className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fff3d6]/75"
              >
                Handle (optional)
              </label>
              <input
                id="goal-handle"
                name="handle"
                type="text"
                maxLength={32}
                value={handle}
                onChange={(e) => {
                  setHandle(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="@dreamer"
                className="w-full rounded-xl border-2 border-[#5a2e1f] bg-[#07060f]/80 px-3.5 py-2.5 font-mono text-sm text-[#fff3d6] placeholder:text-[#fff3d6]/35 focus:border-[#ff7ab0] focus:outline-none"
              />
            </div>

            {/* Theme picker with mini live previews */}
            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#fff3d6]/75">
                Sticker theme
              </span>
              <div
                role="radiogroup"
                aria-label="Sticker card theme"
                className="grid grid-cols-3 gap-2"
              >
                {THEMES.map((key) => {
                  const meta = THEME_META[key];
                  const selected = theme === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTheme(key)}
                      className={`group relative flex flex-col items-start rounded-xl border-2 p-2 text-left transition ${
                        selected
                          ? "border-[#ffd23f] ring-2 ring-[#ffd23f]/40"
                          : "border-[#5a2e1f] opacity-80 hover:opacity-100"
                      } ${meta.bgClass} ${meta.textClass}`}
                    >
                      <span className="flex w-full items-center justify-between">
                        <span className="font-mono text-[11px] font-bold">
                          {meta.name}
                        </span>
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta.accentColor }}
                        />
                      </span>
                      <span
                        className={`mt-0.5 text-[10px] leading-tight ${meta.mutedClass}`}
                      >
                        Aa
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border-2 border-[#e8222a] bg-[#e8222a]/15 px-3.5 py-2.5 text-sm text-[#fff3d6]"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#e8222a]"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {createdGoal && (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#ffd23f] bg-[#ffd23f]/15 px-4 py-3 text-sm text-[#fff3d6]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#ffd23f]"
                  aria-hidden="true"
                />
                <span className="font-medium">
                  Sticker pinned! Author pass saved in this browser.
                </span>
              </div>
              <Link
                href={`/g/${createdGoal.id}`}
                className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-[#ffd23f] underline underline-offset-4 hover:text-[#fff3d6]"
              >
                <span>Open share card</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] text-[#fff3d6]/60">
              No login required · author key saved locally
            </p>
            <motion.button
              type="submit"
              disabled={submitting}
              whileTap={prefersReduced ? undefined : { scale: 0.95 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              className="sticker-pill inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#e8222a] px-6 py-2.5 text-sm font-bold text-[#fff3d6] transition hover:bg-[#ff7ab0] hover:text-[#07060f] disabled:opacity-60 sm:w-auto"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Sticking..." : "Post Delulu Goal"}</span>
            </motion.button>
          </div>
          </div>
        </form>

        {/* Live sticker preview */}
        <div className="lg:col-span-5">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ffd23f]">
              Live Sticker Preview
            </span>
            <span className="font-mono text-[11px] text-[#fff3d6]/60">
              {THEME_META[theme].tagline}
            </span>
          </div>
          <GoalStickerCard goal={previewGoal} preview />
        </div>
      </div>
    </section>
  );
}
