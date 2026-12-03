import { NextResponse } from "next/server";
import { resolveVoterIdentity } from "@/lib/security";
import { getGoalById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { voterHash } = await resolveVoterIdentity(request);
    const goal = await getGoalById(id, voterHash);
    if (!goal) {
      return NextResponse.json({ error: "Goal not found." }, { status: 404 });
    }
    return NextResponse.json({ goal });
  } catch (err) {
    console.error("GET /api/goals/[id] failed:", err);
    return NextResponse.json(
      { error: "Failed to load goal." },
      { status: 500 }
    );
  }
}
