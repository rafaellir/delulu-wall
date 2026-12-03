import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createSeedData } from "./seed";
import { generateManageToken, sha256 } from "./security";
import type {
  GoalListResponse,
  GoalRecord,
  GoalStatus,
  GoalTheme,
  PublicGoal,
  ReportRecord,
  VoteRecord,
  WallTab,
} from "./types";

interface LocalDbSchema {
  goals: GoalRecord[];
  votes: VoteRecord[];
  reports: ReportRecord[];
}

const DATA_DIR = process.env.VERCEL
  ? "/tmp/delulu-wall-data"
  : path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "delulu-wall.json");

interface GlobalDbState {
  db: LocalDbSchema | null;
  mtimeMs: number;
}

const globalForDb = globalThis as unknown as {
  __deluluDbState?: GlobalDbState;
  __deluluWriteQueue?: Promise<unknown>;
};

if (!globalForDb.__deluluDbState) {
  globalForDb.__deluluDbState = { db: null, mtimeMs: 0 };
}
if (!globalForDb.__deluluWriteQueue) {
  globalForDb.__deluluWriteQueue = Promise.resolve();
}

let supabaseSeedChecked = false;

export function normalizeSupabaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  // Recover gracefully if a Supabase dashboard URL was pasted instead of the API URL
  const dashboardMatch = trimmed.match(
    /supabase\.com\/dashboard\/project\/([a-z0-9]+)/i
  );
  if (dashboardMatch?.[1]) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.origin;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
}

function getSupabaseClient(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ""
  );
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function readLocalDb(): Promise<LocalDbSchema> {
  const state = globalForDb.__deluluDbState!;
  try {
    const stat = await fs.stat(DATA_FILE);
    if (state.db && stat.mtimeMs === state.mtimeMs) {
      return state.db;
    }
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    if (Array.isArray(parsed.goals) && parsed.goals.length > 0) {
      state.db = {
        goals: parsed.goals,
        votes: Array.isArray(parsed.votes) ? parsed.votes : [],
        reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      };
      state.mtimeMs = stat.mtimeMs;
      return state.db;
    }
  } catch {
    // File missing or empty -> initialize with seed data
  }

  const seeded = createSeedData();
  const initial: LocalDbSchema = {
    goals: seeded.goals,
    votes: seeded.votes,
    reports: [],
  };
  await writeLocalDb(initial);
  return initial;
}

async function writeLocalDb(db: LocalDbSchema): Promise<void> {
  const state = globalForDb.__deluluDbState!;
  state.db = db;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tempFile = `${DATA_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tempFile, DATA_FILE);
    const stat = await fs.stat(DATA_FILE).catch(() => null);
    state.mtimeMs = stat?.mtimeMs ?? Date.now();
  } catch (err) {
    console.warn("writeLocalDb disk write skipped:", err);
  }
}

function withLocalLock<T>(fn: () => Promise<T>): Promise<T> {
  const queue = globalForDb.__deluluWriteQueue ?? Promise.resolve();
  const next = queue.then(fn, fn);
  globalForDb.__deluluWriteQueue = next.catch(() => undefined);
  return next;
}

async function ensureSupabaseSeeded(sb: SupabaseClient): Promise<void> {
  if (supabaseSeedChecked) return;
  supabaseSeedChecked = true;
  const { count, error } = await sb
    .from("goals")
    .select("*", { count: "exact", head: true });
  if (error || (count ?? 0) > 0) return;

  const seeded = createSeedData();
  await sb
    .from("goals")
    .upsert(seeded.goals, { onConflict: "id", ignoreDuplicates: true });
  if (seeded.votes.length > 0) {
    await sb
      .from("votes")
      .upsert(seeded.votes, {
        onConflict: "goal_id,voter_hash",
        ignoreDuplicates: true,
      });
  }
}

function toPublicGoal(
  g: GoalRecord,
  recentVotes24h: number,
  viewerHasVoted: boolean
): PublicGoal {
  return {
    id: g.id,
    text: g.text,
    handle: g.handle,
    theme: g.theme,
    votes: g.votes,
    recentVotes24h,
    status: g.status,
    reportCount: g.report_count,
    createdAt: g.created_at,
    passedAt: g.passed_at,
    viewerHasVoted,
  };
}

export async function listGoals(params: {
  tab: WallTab;
  limit: number;
  offset: number;
  viewerHash: string;
}): Promise<GoalListResponse> {
  const { tab, limit, offset, viewerHash } = params;
  const sb = getSupabaseClient();
  const cutoff24h = new Date(Date.now() - 24 * 3600_000).toISOString();

  if (sb) {
    await ensureSupabaseSeeded(sb);

    let query = sb
      .from("goals")
      .select("*")
      .neq("status", "hidden");

    if (tab === "passed") {
      query = query.eq("status", "passed");
    }

    const { data: goalsData, error } = await query;
    if (error) {
      throw new Error(`Supabase listGoals error: ${error.message}`);
    }

    const goals = (goalsData ?? []) as GoalRecord[];
    const ids = goals.map((g) => g.id);

    const recentMap = new Map<string, number>();
    const votedSet = new Set<string>();

    if (ids.length > 0) {
      const [recentRpc, { data: viewerVotes }] = await Promise.all([
        sb.rpc("get_recent_vote_counts", {
          p_goal_ids: ids,
          p_since: cutoff24h,
        }),
        sb
          .from("votes")
          .select("goal_id")
          .in("goal_id", ids)
          .eq("voter_hash", viewerHash),
      ]);

      if (!recentRpc.error && Array.isArray(recentRpc.data)) {
        for (const row of recentRpc.data as {
          goal_id: string;
          recent_count: number;
        }[]) {
          recentMap.set(row.goal_id, Number(row.recent_count) || 0);
        }
      } else {
        const { data: recentVotes } = await sb
          .from("votes")
          .select("goal_id")
          .in("goal_id", ids)
          .gte("created_at", cutoff24h);
        for (const v of recentVotes ?? []) {
          recentMap.set(v.goal_id, (recentMap.get(v.goal_id) ?? 0) + 1);
        }
      }

      for (const v of viewerVotes ?? []) {
        votedSet.add(v.goal_id);
      }
    }

    const enriched = goals.map((g) =>
      toPublicGoal(g, recentMap.get(g.id) ?? 0, votedSet.has(g.id))
    );

    sortPublicGoals(enriched, tab);
    const slice = enriched.slice(offset, offset + limit);
    const nextOffset =
      offset + slice.length < enriched.length ? offset + slice.length : null;

    return {
      goals: slice,
      nextOffset,
      total: enriched.length,
      storageMode: "supabase",
    };
  }

  // Local JSON fallback
  const db = await readLocalDb();
  const recentMap = new Map<string, number>();
  const votedSet = new Set<string>();

  for (const v of db.votes) {
    if (v.created_at >= cutoff24h) {
      recentMap.set(v.goal_id, (recentMap.get(v.goal_id) ?? 0) + 1);
    }
    if (v.voter_hash === viewerHash) {
      votedSet.add(v.goal_id);
    }
  }

  const visible = db.goals.filter((g) => {
    if (g.status === "hidden") return false;
    if (tab === "passed") return g.status === "passed";
    return true;
  });

  const enriched = visible.map((g) =>
    toPublicGoal(g, recentMap.get(g.id) ?? 0, votedSet.has(g.id))
  );

  sortPublicGoals(enriched, tab);
  const slice = enriched.slice(offset, offset + limit);
  const nextOffset =
    offset + slice.length < enriched.length ? offset + slice.length : null;

  return {
    goals: slice,
    nextOffset,
    total: enriched.length,
    storageMode: "local",
  };
}

function sortPublicGoals(items: PublicGoal[], tab: WallTab) {
  if (tab === "trending") {
    items.sort((a, b) => {
      if (b.recentVotes24h !== a.recentVotes24h) {
        return b.recentVotes24h - a.recentVotes24h;
      }
      if (b.votes !== a.votes) return b.votes - a.votes;
      return b.createdAt.localeCompare(a.createdAt);
    });
  } else if (tab === "passed") {
    items.sort((a, b) => {
      const aTime = a.passedAt ?? a.createdAt;
      const bTime = b.passedAt ?? b.createdAt;
      return bTime.localeCompare(aTime);
    });
  } else {
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export async function getGoalById(
  id: string,
  viewerHash?: string
): Promise<PublicGoal | null> {
  const sb = getSupabaseClient();
  const cutoff24h = new Date(Date.now() - 24 * 3600_000).toISOString();

  if (sb) {
    await ensureSupabaseSeeded(sb);
    const { data, error } = await sb
      .from("goals")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    const goal = data as GoalRecord;
    if (goal.status === "hidden") return null;

    const [{ count: recentCount }, { data: viewerVote }] = await Promise.all([
      sb
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("goal_id", id)
        .gte("created_at", cutoff24h),
      viewerHash
        ? sb
            .from("votes")
            .select("goal_id")
            .eq("goal_id", id)
            .eq("voter_hash", viewerHash)
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

    return toPublicGoal(goal, recentCount ?? 0, Boolean(viewerVote));
  }

  const db = await readLocalDb();
  const goal = db.goals.find((g) => g.id === id);
  if (!goal || goal.status === "hidden") return null;

  let recentCount = 0;
  let viewerHasVoted = false;
  for (const v of db.votes) {
    if (v.goal_id !== id) continue;
    if (v.created_at >= cutoff24h) recentCount += 1;
    if (viewerHash && v.voter_hash === viewerHash) viewerHasVoted = true;
  }

  return toPublicGoal(goal, recentCount, viewerHasVoted);
}

export async function createGoal(input: {
  text: string;
  handle: string | null;
  theme: GoalTheme;
}): Promise<{ goal: PublicGoal; manageToken: string }> {
  const id = crypto.randomUUID();
  const manageToken = generateManageToken();
  const manageTokenHash = sha256(manageToken);
  const now = new Date().toISOString();

  const record: GoalRecord = {
    id,
    text: input.text,
    handle: input.handle,
    theme: input.theme,
    votes: 1, // Author's initial conviction spark
    status: "active",
    manage_token_hash: manageTokenHash,
    report_count: 0,
    created_at: now,
    passed_at: null,
  };

  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.from("goals").insert(record);
    if (error) {
      throw new Error(`Supabase createGoal error: ${error.message}`);
    }
    return {
      goal: toPublicGoal(record, 1, false),
      manageToken,
    };
  }

  await withLocalLock(async () => {
    const db = await readLocalDb();
    db.goals.unshift(record);
    await writeLocalDb(db);
  });

  return {
    goal: toPublicGoal(record, 1, false),
    manageToken,
  };
}

export async function voteGoal(
  id: string,
  voterHash: string
): Promise<{ ok: boolean; voted: boolean; votes: number; error?: string }> {
  const sb = getSupabaseClient();

  if (sb) {
    const { data: existing } = await sb
      .from("goals")
      .select("id, status, votes")
      .eq("id", id)
      .maybeSingle();

    if (!existing || existing.status === "hidden") {
      return { ok: false, voted: false, votes: 0, error: "Goal not found." };
    }

    const { data, error } = await sb.rpc("cast_vote", {
      p_goal_id: id,
      p_voter_hash: voterHash,
    });

    if (error) {
      throw new Error(`Supabase voteGoal error: ${error.message}`);
    }

    const row = Array.isArray(data) ? data[0] : data;
    return {
      ok: true,
      voted: Boolean(row?.voted),
      votes: Number(row?.votes ?? existing.votes),
    };
  }

  return withLocalLock(async () => {
    const db = await readLocalDb();
    const goal = db.goals.find((g) => g.id === id);
    if (!goal || goal.status === "hidden") {
      return { ok: false, voted: false, votes: 0, error: "Goal not found." };
    }

    const alreadyVoted = db.votes.some(
      (v) => v.goal_id === id && v.voter_hash === voterHash
    );
    if (alreadyVoted) {
      return { ok: true, voted: false, votes: goal.votes };
    }

    db.votes.push({
      goal_id: id,
      voter_hash: voterHash,
      created_at: new Date().toISOString(),
    });
    goal.votes += 1;
    await writeLocalDb(db);

    return { ok: true, voted: true, votes: goal.votes };
  });
}

export async function markGoalPassed(
  id: string,
  manageToken: string
): Promise<{ ok: boolean; goal?: PublicGoal; error?: string }> {
  if (!manageToken) {
    return { ok: false, error: "Missing author manage token." };
  }
  const tokenHash = sha256(manageToken);
  const now = new Date().toISOString();
  const sb = getSupabaseClient();

  if (sb) {
    const { data: goal, error } = await sb
      .from("goals")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !goal) {
      return { ok: false, error: "Goal not found." };
    }
    const typed = goal as GoalRecord;
    if (typed.manage_token_hash !== tokenHash) {
      return { ok: false, error: "Only the goal author can mark this passed." };
    }
    if (typed.status === "passed") {
      return { ok: true, goal: toPublicGoal(typed, 0, false) };
    }

    const { data: updated, error: updErr } = await sb
      .from("goals")
      .update({ status: "passed", passed_at: now })
      .eq("id", id)
      .select("*")
      .single();

    if (updErr || !updated) {
      return { ok: false, error: "Failed to update goal status." };
    }

    return { ok: true, goal: toPublicGoal(updated as GoalRecord, 0, false) };
  }

  return withLocalLock(async () => {
    const db = await readLocalDb();
    const goal = db.goals.find((g) => g.id === id);
    if (!goal) {
      return { ok: false, error: "Goal not found." };
    }
    if (goal.manage_token_hash !== tokenHash) {
      return { ok: false, error: "Only the goal author can mark this passed." };
    }
    if (goal.status !== "passed") {
      goal.status = "passed";
      goal.passed_at = now;
      await writeLocalDb(db);
    }
    return { ok: true, goal: toPublicGoal(goal, 0, false) };
  });
}

export async function reportGoal(
  id: string,
  reporterHash: string
): Promise<{
  ok: boolean;
  reported: boolean;
  reportCount: number;
  status: GoalStatus;
  error?: string;
}> {
  const sb = getSupabaseClient();

  if (sb) {
    const { data: existing } = await sb
      .from("goals")
      .select("id, report_count, status")
      .eq("id", id)
      .maybeSingle();

    if (!existing) {
      return {
        ok: false,
        reported: false,
        reportCount: 0,
        status: "hidden",
        error: "Goal not found.",
      };
    }

    const { data, error } = await sb.rpc("report_goal", {
      p_goal_id: id,
      p_reporter_hash: reporterHash,
    });
    if (error) {
      throw new Error(`Supabase reportGoal error: ${error.message}`);
    }
    const row = Array.isArray(data) ? data[0] : data;
    return {
      ok: true,
      reported: Boolean(row?.reported),
      reportCount: Number(row?.report_count ?? existing.report_count),
      status: (row?.status ?? existing.status) as GoalStatus,
    };
  }

  return withLocalLock(async () => {
    const db = await readLocalDb();
    const goal = db.goals.find((g) => g.id === id);
    if (!goal) {
      return {
        ok: false,
        reported: false,
        reportCount: 0,
        status: "hidden",
        error: "Goal not found.",
      };
    }

    const alreadyReported = db.reports.some(
      (r) => r.goal_id === id && r.reporter_hash === reporterHash
    );
    if (alreadyReported) {
      return {
        ok: true,
        reported: false,
        reportCount: goal.report_count,
        status: goal.status,
      };
    }

    db.reports.push({
      goal_id: id,
      reporter_hash: reporterHash,
      created_at: new Date().toISOString(),
    });
    goal.report_count += 1;
    if (goal.report_count >= 3 && goal.status === "active") {
      goal.status = "hidden";
    }
    await writeLocalDb(db);

    return {
      ok: true,
      reported: true,
      reportCount: goal.report_count,
      status: goal.status,
    };
  });
}

export async function listAdminGoals(): Promise<PublicGoal[]> {
  const sb = getSupabaseClient();
  if (sb) {
    await ensureSupabaseSeeded(sb);
    const { data, error } = await sb
      .from("goals")
      .select("*")
      .order("report_count", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return ((data ?? []) as GoalRecord[]).map((g) =>
      toPublicGoal(g, 0, false)
    );
  }

  const db = await readLocalDb();
  return [...db.goals]
    .sort((a, b) => {
      if (b.report_count !== a.report_count) {
        return b.report_count - a.report_count;
      }
      return b.created_at.localeCompare(a.created_at);
    })
    .map((g) => toPublicGoal(g, 0, false));
}

export async function adminUpdateGoal(
  id: string,
  action: "unhide" | "delete"
): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabaseClient();
  if (sb) {
    if (action === "delete") {
      const { error } = await sb.from("goals").delete().eq("id", id);
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
    const { error } = await sb
      .from("goals")
      .update({ status: "active", report_count: 0 })
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
    await sb.from("reports").delete().eq("goal_id", id);
    return { ok: true };
  }

  return withLocalLock(async () => {
    const db = await readLocalDb();
    const idx = db.goals.findIndex((g) => g.id === id);
    if (idx === -1) return { ok: false, error: "Goal not found." };

    if (action === "delete") {
      db.goals.splice(idx, 1);
      db.votes = db.votes.filter((v) => v.goal_id !== id);
      db.reports = db.reports.filter((r) => r.goal_id !== id);
    } else {
      db.goals[idx].status = db.goals[idx].passed_at ? "passed" : "active";
      db.goals[idx].report_count = 0;
      db.reports = db.reports.filter((r) => r.goal_id !== id);
    }
    await writeLocalDb(db);
    return { ok: true };
  });
}
