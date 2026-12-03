import { NextResponse } from "next/server";
import { adminUpdateGoal } from "@/lib/store";
import { verifyAdminSecret } from "../route";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await params;
  const result = await adminUpdateGoal(id, "unhide");
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Goal not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const { id } = await params;
  const result = await adminUpdateGoal(id, "delete");
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "Goal not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
