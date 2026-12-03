import crypto from "crypto";
import { NextResponse } from "next/server";
import { listAdminGoals } from "@/lib/store";

export const dynamic = "force-dynamic";

export function verifyAdminSecret(request: Request): {
  ok: boolean;
  status: number;
  error?: string;
} {
  const configured = process.env.ADMIN_SECRET;
  if (!configured) {
    return {
      ok: false,
      status: 503,
      error: "ADMIN_SECRET is not configured on this server.",
    };
  }
  const provided = request.headers.get("x-admin-secret") ?? "";
  const a = Buffer.from(configured);
  const b = Buffer.from(provided);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, status: 401, error: "Invalid admin secret." };
  }
  return { ok: true, status: 200 };
}

export async function GET(request: Request) {
  const auth = verifyAdminSecret(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const goals = await listAdminGoals();
  return NextResponse.json({ goals });
}
