import type { GoalRecord, VoteRecord } from "./types";

interface SeedGoalBlueprint {
  id: string;
  text: string;
  handle: string | null;
  theme: "dusk" | "cosmic" | "paper";
  votes: number;
  recentVotes24h: number;
  status: "active" | "passed";
  hoursAgo: number;
  passedHoursAgo?: number;
}

const BLUEPRINTS: SeedGoalBlueprint[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    text: "Run a marathon without training",
    handle: "@knees_optional",
    theme: "dusk",
    votes: 400,
    recentVotes24h: 112,
    status: "active",
    hoursAgo: 19,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    text: "Get into Stanford",
    handle: "@gpa_is_a_construct",
    theme: "paper",
    votes: 318,
    recentVotes24h: 84,
    status: "passed",
    hoursAgo: 96,
    passedHoursAgo: 12,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    text: "Become fluent in English by Friday",
    handle: "@duolingo_hostage",
    theme: "cosmic",
    votes: 274,
    recentVotes24h: 96,
    status: "active",
    hoursAgo: 14,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    text: "Finish my startup before 18",
    handle: "@shipping_at_math",
    theme: "dusk",
    votes: 215,
    recentVotes24h: 64,
    status: "passed",
    hoursAgo: 140,
    passedHoursAgo: 30,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    text: "Learn guitar in a weekend",
    handle: "@four_chords_max",
    theme: "paper",
    votes: 168,
    recentVotes24h: 49,
    status: "active",
    hoursAgo: 28,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    text: "Wake up at 5am forever",
    handle: "@snooze_destroyer",
    theme: "cosmic",
    votes: 142,
    recentVotes24h: 53,
    status: "active",
    hoursAgo: 11,
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    text: "Teach my orange cat to pay rent by opening an ASMR channel",
    handle: "@meow_llc",
    theme: "paper",
    votes: 119,
    recentVotes24h: 41,
    status: "active",
    hoursAgo: 36,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    text: "Read 52 books this year after reading 0 since high school",
    handle: "@library_card_hot",
    theme: "dusk",
    votes: 94,
    recentVotes24h: 28,
    status: "active",
    hoursAgo: 44,
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    text: "Zero inbox and zero unread tabs for an entire month",
    handle: "@tab_hoarder",
    theme: "cosmic",
    votes: 76,
    recentVotes24h: 19,
    status: "passed",
    hoursAgo: 210,
    passedHoursAgo: 5,
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    text: "Move to Tokyo with one carry-on bag and vibes",
    handle: "@shibuya_bound",
    theme: "dusk",
    votes: 63,
    recentVotes24h: 34,
    status: "active",
    hoursAgo: 8,
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    text: "Qualify for the next Winter Olympics in curling starting today",
    handle: "@broom_pro",
    theme: "paper",
    votes: 51,
    recentVotes24h: 22,
    status: "active",
    hoursAgo: 16,
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    text: "Bake croissants from scratch on a Tuesday night without crying",
    handle: "@butter_layers",
    theme: "paper",
    votes: 38,
    recentVotes24h: 14,
    status: "active",
    hoursAgo: 52,
  },
  {
    id: "11111111-1111-4111-8111-111111111113",
    text: "Win a hackathon solo on 3 hours of sleep and iced matcha",
    handle: "@matcha_compiler",
    theme: "cosmic",
    votes: 27,
    recentVotes24h: 18,
    status: "active",
    hoursAgo: 5,
  },
  {
    id: "11111111-1111-4111-8111-111111111114",
    text: "Fix my posture permanently by next Monday",
    handle: null,
    theme: "dusk",
    votes: 17,
    recentVotes24h: 9,
    status: "active",
    hoursAgo: 7,
  },
  {
    id: "11111111-1111-4111-8111-111111111115",
    text: "Write a bestselling sci-fi novel during my lunch breaks",
    handle: "@lore_keeper",
    theme: "cosmic",
    votes: 9,
    recentVotes24h: 6,
    status: "active",
    hoursAgo: 3,
  },
  {
    id: "11111111-1111-4111-8111-111111111116",
    text: "Parallel park on the first try with people watching",
    handle: "@curb_fearless",
    theme: "paper",
    votes: 3,
    recentVotes24h: 3,
    status: "active",
    hoursAgo: 1,
  },
];

export function createSeedData(): {
  goals: GoalRecord[];
  votes: VoteRecord[];
} {
  const now = Date.now();
  const goals: GoalRecord[] = [];
  const votes: VoteRecord[] = [];

  for (const bp of BLUEPRINTS) {
    const createdAt = new Date(now - bp.hoursAgo * 3600_000).toISOString();
    const passedAt =
      bp.status === "passed" && bp.passedHoursAgo !== undefined
        ? new Date(now - bp.passedHoursAgo * 3600_000).toISOString()
        : null;

    goals.push({
      id: bp.id,
      text: bp.text,
      handle: bp.handle,
      theme: bp.theme,
      votes: bp.votes,
      status: bp.status,
      manage_token_hash: "seed-unclaimable",
      report_count: 0,
      created_at: createdAt,
      passed_at: passedAt,
    });

    // Populate recent 24h vote records so Trending tab ranks accurately
    for (let i = 0; i < bp.recentVotes24h; i += 1) {
      votes.push({
        goal_id: bp.id,
        voter_hash: `seed-${bp.id.slice(-4)}-${i}`,
        created_at: new Date(
          now - ((i * 11) % 22) * 3600_000 - (i % 50) * 60_000
        ).toISOString(),
      });
    }
  }

  return { goals, votes };
}
