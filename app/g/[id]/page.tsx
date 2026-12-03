import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GoalDetailView from "@/components/GoalDetailView";
import { getDeluluLevel } from "@/lib/delulu";
import { getGoalById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const goal = await getGoalById(id);

  if (!goal) {
    return {
      title: "Goal Not Found",
    };
  }

  const level = getDeluluLevel(goal.votes, goal.status);
  const title = `"${goal.text}"`;
  const description = `${level.label} (${level.percent}%) · ${goal.votes} votes on Delulu Wall${goal.status === "passed" ? " · Reality Check Passed" : ""}`;
  const ogUrl = `/api/og/${goal.id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: goal.text,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function GoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const goal = await getGoalById(id);

  if (!goal) {
    notFound();
  }

  return <GoalDetailView initialGoal={goal} />;
}
