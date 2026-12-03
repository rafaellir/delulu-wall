"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Eye,
  Lock,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import NightSkyBackdrop from "@/components/NightSkyBackdrop";
import type { PublicGoal } from "@/lib/types";

export default function AdminPage() {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [goals, setGoals] = useState<PublicGoal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadAdminGoals(adminSecret: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/goals", {
        headers: { "x-admin-secret": adminSecret },
      });
      const data = (await res.json()) as {
        goals?: PublicGoal[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        setUnlocked(false);
        return;
      }
      setGoals(data.goals ?? []);
      setUnlocked(true);
    } catch {
      setError("Failed to connect to admin API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(id: string, action: "unhide" | "delete") {
    const res = await fetch(`/api/admin/goals/${id}`, {
      method: action === "delete" ? "DELETE" : "PATCH",
      headers: { "x-admin-secret": secret },
    });
    if (res.ok) {
      if (action === "delete") {
        setGoals((prev) => prev.filter((g) => g.id !== id));
      } else {
        setGoals((prev) =>
          prev.map((g) =>
            g.id === id
              ? { ...g, status: g.passedAt ? "passed" : "active", reportCount: 0 }
              : g
          )
        );
      }
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <NightSkyBackdrop />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-6 sm:px-6">
        <Link
          href="/"
          className="sticker-pill inline-flex items-center gap-2 rounded-full bg-[#12104a] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Wall</span>
        </Link>
        <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ffd23f]">
          Moderation Desk
        </span>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        {!unlocked ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAdminGoals(secret);
            }}
            className="sticker-card mx-auto max-w-md rounded-[24px] bg-[#12104a]/90 p-6 sm:p-8"
          >
            <div className="mb-4 flex items-center gap-2.5 text-[#ffd23f]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h1 className="text-xl font-bold text-[#fff3d6]">
                Admin Moderation
              </h1>
            </div>
            <p className="mb-4 text-sm text-[#fff3d6]/75">
              Enter your <code className="font-mono text-[#ff7ab0]">ADMIN_SECRET</code>{" "}
              to review reported and hidden goals.
            </p>
            <label htmlFor="admin-secret" className="sr-only">
              Admin Secret
            </label>
            <input
              id="admin-secret"
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="ADMIN_SECRET"
              required
              className="w-full rounded-xl border-2 border-[#5a2e1f] bg-[#07060f] px-4 py-3 font-mono text-sm text-[#fff3d6] focus:border-[#ff7ab0] focus:outline-none"
            />
            {error && (
              <p className="mt-3 font-mono text-xs text-[#e8222a]">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="sticker-pill mt-4 w-full rounded-full bg-[#ffd23f] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#07060f] transition hover:bg-[#ff7ab0]"
            >
              {loading ? "Checking..." : "Unlock Moderation Queue"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold text-[#fff3d6]">
                All Goals ({goals.length})
              </h1>
              <button
                type="button"
                onClick={() => loadAdminGoals(secret)}
                className="sticker-pill rounded-full bg-[#12104a] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#fff3d6]"
              >
                Refresh
              </button>
            </div>

            <div className="space-y-3">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="sticker-card flex flex-col justify-between gap-4 rounded-2xl bg-[#12104a]/85 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${
                          g.status === "hidden"
                            ? "bg-[#e8222a]/25 text-[#e8222a]"
                            : g.status === "passed"
                              ? "bg-[#ffd23f]/25 text-[#ffd23f]"
                              : "bg-[#5b2f9e]/45 text-[#fff3d6]"
                        }`}
                      >
                        {g.status}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#ff7ab0]">
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {g.reportCount} reports
                      </span>
                      <span className="text-[#fff3d6]/65">
                        {g.handle || "@anon_dreamer"} · {g.votes} votes
                      </span>
                    </div>
                    <p className="font-semibold text-[#fff3d6] break-words">
                      {g.text}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {(g.status === "hidden" || g.reportCount > 0) && (
                      <button
                        type="button"
                        onClick={() => handleAction(g.id, "unhide")}
                        className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#ffd23f]/50 bg-[#ffd23f]/15 px-3.5 py-2 font-mono text-xs font-bold text-[#ffd23f] hover:bg-[#ffd23f] hover:text-[#07060f]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unhide</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAction(g.id, "delete")}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#e8222a]/60 bg-[#e8222a]/15 px-3.5 py-2 font-mono text-xs font-bold text-[#e8222a] hover:bg-[#e8222a] hover:text-[#fff3d6]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
