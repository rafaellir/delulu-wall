import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { normalizeSupabaseUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = normalizeSupabaseUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ""
  );
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

  if (!url || !key) {
    return NextResponse.json({
      ok: false,
      mode: "local",
      hasUrl: Boolean(url),
      hasServiceRoleKey: Boolean(key),
      hint: "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables and redeploy.",
    });
  }

  try {
    const sb = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { count, error } = await sb
      .from("goals")
      .select("*", { count: "exact", head: true });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          mode: "supabase",
          error: error.message,
          code: error.code,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "supabase",
      goalCount: count ?? 0,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        mode: "supabase",
        error: err instanceof Error ? err.message : "Unknown connection error",
      },
      { status: 500 }
    );
  }
}
