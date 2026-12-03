import HomeClient from "@/components/HomeClient";
import { listGoals } from "@/lib/store";
import type { GoalListResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialData: GoalListResponse;
  let initialError: string | null = null;

  try {
    initialData = await listGoals({
      tab: "trending",
      limit: 12,
      offset: 0,
      viewerHash: "ssr-guest",
    });
  } catch (err) {
    console.error("HomePage listGoals failed:", err);
    initialError =
      err instanceof Error
        ? err.message
        : "Could not connect to the database.";
    initialData = {
      goals: [],
      nextOffset: null,
      total: 0,
      storageMode: "supabase",
    };
  }

  return <HomeClient initialData={initialData} initialError={initialError} />;
}
