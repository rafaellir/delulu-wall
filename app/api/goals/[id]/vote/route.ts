import { NextResponse } from "next/server";
import {
  checkRateLimit,
  resolveVoterIdentity,
  VOTER_COOKIE_NAME,
} from "@/lib/security";
import { voteGoal } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { voterId, voterHash, ipHash, isNewCookie } =
      await resolveVoterIdentity(request);

    // Rate limit voting per IP (80 votes/hour)
    const rl = checkRateLimit(`vote:${ipHash}`, 80, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Voting too fast—take a breath and try again shortly." },
        { status: 429 }
      );
    }

    const result = await voteGoal(id, voterHash);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? "Goal not found." },
        { status: 404 }
      );
    }

    const response = NextResponse.json(result);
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
  } catch (err) {
    console.error("POST /api/goals/[id]/vote failed:", err);
    return NextResponse.json(
      { error: "Could not register your vote." },
      { status: 500 }
    );
  }
}
