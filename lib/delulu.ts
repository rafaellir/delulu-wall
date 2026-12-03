import type { GoalStatus, GoalTheme } from "./types";

export type DeluluLevelLabel =
  | "Mildly delulu"
  | "Certified delulu"
  | "Legendary delulu";

export interface DeluluLevelInfo {
  percent: number;
  label: DeluluLevelLabel;
}

export function getDeluluLevel(
  votes: number,
  status: GoalStatus = "active"
): DeluluLevelInfo {
  const safeVotes = Math.max(0, votes);
  // Logarithmic curve: early votes feel rewarding, 400+ hits 100%
  const raw = Math.round(
    (Math.log10(safeVotes + 1) / Math.log10(401)) * 100
  );
  const percent =
    status === "passed"
      ? Math.max(82, Math.min(100, raw))
      : Math.max(safeVotes > 0 ? 8 : 5, Math.min(100, raw));

  let label: DeluluLevelLabel = "Mildly delulu";
  if (percent >= 80) {
    label = "Legendary delulu";
  } else if (percent >= 30) {
    label = "Certified delulu";
  }

  return { percent, label };
}

export function getDeluluVariant(
  votes: number,
  status: GoalStatus
): "default" | "happy" | "dizzy" {
  if (status === "passed") return "happy";
  if (votes >= 140) return "dizzy";
  return "default";
}

export function getStickerRotation(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  // Deterministic tilt between -2.0 and +2.0 degrees so stickers feel lively without clipping
  const normalized = (Math.abs(hash) % 40) / 10 - 2.0;
  if (Math.abs(normalized) < 0.4) {
    return normalized >= 0 ? 0.65 : -0.65;
  }
  return Number(normalized.toFixed(2));
}

export const THEME_META: Record<
  GoalTheme,
  {
    name: string;
    tagline: string;
    bgClass: string;
    textClass: string;
    mutedClass: string;
    badgeBgClass: string;
    accentColor: string;
  }
> = {
  dusk: {
    name: "Dusk",
    tagline: "Midnight indigo",
    bgClass:
      "bg-[#12104a] bg-gradient-to-br from-[#12104a] via-[#1c1668] to-[#291b7a]",
    textClass: "text-[#fff3d6]",
    mutedClass: "text-[#fff3d6]/75",
    badgeBgClass: "bg-[#07060f]/45 border-[#ff7ab0]/45 text-[#fff3d6]",
    accentColor: "#ff7ab0",
  },
  cosmic: {
    name: "Cosmic",
    tagline: "Royal violet",
    bgClass:
      "bg-[#5b2f9e] bg-gradient-to-br from-[#5b2f9e] via-[#4a2288] to-[#281258]",
    textClass: "text-[#fff3d6]",
    mutedClass: "text-[#fff3d6]/80",
    badgeBgClass: "bg-[#07060f]/45 border-[#ffd23f]/50 text-[#ffd23f]",
    accentColor: "#ffd23f",
  },
  paper: {
    name: "Paper",
    tagline: "Sticker cream",
    bgClass:
      "bg-[#fff3d6] bg-gradient-to-br from-[#fff3d6] via-[#fcecd0] to-[#f3dcaf]",
    textClass: "text-[#07060f]",
    mutedClass: "text-[#5a2e1f]/80",
    badgeBgClass: "bg-[#5a2e1f]/10 border-[#5a2e1f]/30 text-[#5a2e1f]",
    accentColor: "#e8222a",
  },
};

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
