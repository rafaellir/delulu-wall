import { NextResponse } from "next/server";
import {
  checkRateLimit,
  resolveVoterIdentity,
  VOTER_COOKIE_NAME,
} from "@/lib/security";
import { reportGoal } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { voterId, voterHash, ipHash, isNewCookie } =
      await resolveVoterIdentity(request);

    const rl = checkRateLimit(`report:${ipHash}`, 20, 60 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Report limit reached. Try again later." },
        { status: 429 }
      );
    }

    const result = await reportGoal(id, voterHash);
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
    console.error("POST /api/goals/[id]/report failed:", err);
    return NextResponse.json(
      { error: "Failed to submit report." },
      { status: 500 }
    );
  }
}
