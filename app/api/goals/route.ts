import { NextResponse } from "next/server";
import { validateGoalSubmission } from "@/lib/moderation";
import {
  checkRateLimit,
  resolveVoterIdentity,
  VOTER_COOKIE_NAME,
} from "@/lib/security";
import { createGoal, listGoals } from "@/lib/store";
import type { WallTab } from "@/lib/types";

export const dynamic = "force-dynamic";

function attachVoterCookie(
  response: NextResponse,
  voterId: string,
  isNewCookie: boolean
) {
  if (isNewCookie) {
    response.cookies.set(VOTER_COOKIE_NAME, voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawTab = searchParams.get("tab") ?? "trending";
    const tab: WallTab =
      rawTab === "new" || rawTab === "passed" ? rawTab : "trending";
    const limit = Math.min(
      30,
      Math.max(1, Number.parseInt(searchParams.get("limit") ?? "12", 10) || 12)
    );
    const offset = Math.max(
      0,
      Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0
    );

    const { voterId, voterHash, isNewCookie } =
      await resolveVoterIdentity(request);
    const data = await listGoals({
      tab,
      limit,
      offset,
      viewerHash: voterHash,
    });

    return attachVoterCookie(NextResponse.json(data), voterId, isNewCookie);
  } catch (err) {
    console.error("GET /api/goals failed:", err);
    return NextResponse.json(
      { error: "Could not load goals right now." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { voterId, ipHash, isNewCookie } =
      await resolveVoterIdentity(request);

    // 5 posts per hour per IP
    const rl = checkRateLimit(`post:${ipHash}`, 5, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Easy there—you can post up to 5 delulu goals per hour. Try again in ${Math.ceil(rl.retryAfterSeconds / 60)}m.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const moderation = validateGoalSubmission({
      text: (body as { text?: unknown }).text,
      handle: (body as { handle?: unknown }).handle,
      theme: (body as { theme?: unknown }).theme,
    });

    if (!moderation.ok || !moderation.cleanText || !moderation.theme) {
      return NextResponse.json(
        { error: moderation.error ?? "Goal failed moderation." },
        { status: 400 }
      );
    }

    const created = await createGoal({
      text: moderation.cleanText,
      handle: moderation.cleanHandle ?? null,
      theme: moderation.theme,
    });

    return attachVoterCookie(
      NextResponse.json(created, { status: 201 }),
      voterId,
      isNewCookie
    );
  } catch (err) {
    console.error("POST /api/goals failed:", err);
    return NextResponse.json(
      { error: "Could not pin your goal right now." },
      { status: 500 }
    );
  }
}
