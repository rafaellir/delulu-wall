import HomeClient from "@/components/HomeClient";
import { listGoals } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await listGoals({
    tab: "trending",
    limit: 12,
    offset: 0,
    viewerHash: "ssr-guest",
  });

  return <HomeClient initialData={initialData} />;
}
