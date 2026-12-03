import { NextResponse } from "next/server";
import { markGoalPassed } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = (await request.json().catch(() => ({}))) as {
      manageToken?: unknown;
    };
    const headerToken = request.headers.get("x-manage-token");
    const manageToken =
      typeof body.manageToken === "string"
        ? body.manageToken
        : headerToken ?? "";

    const result = await markGoalPassed(id, manageToken);
    if (!result.ok || !result.goal) {
      const status =
        result.error === "Goal not found."
          ? 404
          : result.error?.includes("author")
            ? 403
            : 400;
      return NextResponse.json(
        { error: result.error ?? "Could not update goal." },
        { status }
      );
    }

    return NextResponse.json({ ok: true, goal: result.goal });
  } catch (err) {
    console.error("POST /api/goals/[id]/pass failed:", err);
    return NextResponse.json(
      { error: "Failed to mark goal as achieved." },
      { status: 500 }
    );
  }
}
