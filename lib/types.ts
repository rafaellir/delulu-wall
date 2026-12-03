export type GoalTheme = "dusk" | "cosmic" | "paper";
export type GoalStatus = "active" | "passed" | "hidden";
export type WallTab = "trending" | "new" | "passed";

export interface GoalRecord {
  id: string;
  text: string;
  handle: string | null;
  theme: GoalTheme;
  votes: number;
  status: GoalStatus;
  manage_token_hash: string;
  report_count: number;
  created_at: string;
  passed_at: string | null;
}

export interface VoteRecord {
  goal_id: string;
  voter_hash: string;
  created_at: string;
}

export interface ReportRecord {
  goal_id: string;
  reporter_hash: string;
  created_at: string;
}

export interface PublicGoal {
  id: string;
  text: string;
  handle: string | null;
  theme: GoalTheme;
  votes: number;
  recentVotes24h: number;
  status: GoalStatus;
  reportCount: number;
  createdAt: string;
  passedAt: string | null;
  viewerHasVoted: boolean;
}

export interface GoalListResponse {
  goals: PublicGoal[];
  nextOffset: number | null;
  total: number;
  storageMode: "supabase" | "local";
}
