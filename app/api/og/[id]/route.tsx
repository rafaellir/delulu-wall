import { ImageResponse } from "next/og";
import { getDeluluLevel } from "@/lib/delulu";
import { getGoalById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const isSquare = searchParams.get("format") === "square";

  const width = isSquare ? 1080 : 1200;
  const height = isSquare ? 1080 : 630;

  const goal = await getGoalById(id);

  const text = goal?.text ?? "Dreaming big on Delulu Wall";
  const handle = goal?.handle ?? "@anon_dreamer";
  const theme = goal?.theme ?? "dusk";
  const votes = goal?.votes ?? 1;
  const status = goal?.status ?? "active";
  const level = getDeluluLevel(votes, status);

  const cardBg =
    theme === "paper"
      ? "#fff3d6"
      : theme === "cosmic"
        ? "#5b2f9e"
        : "#12104a";
  const cardText = theme === "paper" ? "#07060f" : "#fff3d6";
  const cardMuted =
    theme === "paper" ? "rgba(90, 46, 31, 0.78)" : "rgba(255, 243, 214, 0.78)";
  const accentColor =
    status === "passed"
      ? "#ffd23f"
      : theme === "paper"
        ? "#e8222a"
        : theme === "cosmic"
          ? "#ffd23f"
          : "#ff7ab0";

  const response = new ImageResponse(
    (
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: isSquare ? "72px" : "52px",
          backgroundColor: "#07060f",
          backgroundImage:
            "radial-gradient(circle at 18% 18%, rgba(91,47,158,0.6) 0%, transparent 55%), radial-gradient(circle at 84% 82%, rgba(255,122,176,0.3) 0%, transparent 50%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* Sticker card */}
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: isSquare ? "64px" : "48px 54px",
            borderRadius: "36px",
            border: "6px solid #5a2e1f",
            backgroundColor: cardBg,
            color: cardText,
            boxShadow: "0 18px 0 rgba(90, 46, 31, 0.92)",
          }}
        >
          {/* Top header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: isSquare ? "92px" : "76px",
                  height: isSquare ? "92px" : "76px",
                  borderRadius: "24px",
                  border: "4px solid #5a2e1f",
                  backgroundColor: "#050505",
                }}
              >
                <svg
                  width={isSquare ? "70" : "58"}
                  height={isSquare ? "56" : "46"}
                  viewBox="270 390 540 430"
                >
                  <polygon
                    points="362,570 392,402 505,500"
                    fill="#050505"
                    stroke="#5a2e1f"
                    strokeWidth="12"
                  />
                  <polygon
                    points="718,570 688,402 575,500"
                    fill="#050505"
                    stroke="#5a2e1f"
                    strokeWidth="12"
                  />
                  <polygon points="396,480 402,440 458,492" fill="#e8222a" />
                  <polygon points="684,480 678,440 622,492" fill="#e8222a" />
                  <ellipse
                    cx="540"
                    cy="640"
                    rx="200"
                    ry="150"
                    fill="#050505"
                    stroke="#5a2e1f"
                    strokeWidth="12"
                  />
                  <circle
                    cx="470"
                    cy="645"
                    r="38"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="9"
                  />
                  <circle cx="470" cy="645" r="14" fill="#fff" />
                  <circle
                    cx="610"
                    cy="645"
                    r="38"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="9"
                  />
                  <circle cx="610" cy="645" r="14" fill="#fff" />
                  <path
                    d="M418 565 Q470 535 520 558"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="8"
                  />
                  <path
                    d="M560 558 Q610 535 662 565"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="8"
                  />
                  <path
                    d="M432 772 Q540 805 648 772"
                    fill="none"
                    stroke="#e8222a"
                    strokeWidth="24"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: isSquare ? "28px" : "24px",
                    fontWeight: 800,
                  }}
                >
                  {handle}
                </span>
                <span
                  style={{
                    fontSize: isSquare ? "20px" : "18px",
                    color: cardMuted,
                  }}
                >
                  DELULU WALL
                </span>
              </div>
            </div>

            {status === "passed" ? (
              <div
                style={{
                  display: "flex",
                  padding: "12px 22px",
                  borderRadius: "16px",
                  border: "4px solid #e8222a",
                  backgroundColor: "#07060f",
                  color: "#e8222a",
                  fontSize: isSquare ? "22px" : "20px",
                  fontWeight: 900,
                  letterSpacing: "0.08em",
                }}
              >
                REALITY CHECK PASSED
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: "999px",
                  border: `3px solid ${accentColor}`,
                  color: accentColor,
                  fontSize: isSquare ? "22px" : "18px",
                  fontWeight: 800,
                }}
              >
                {level.label.toUpperCase()}
              </div>
            )}
          </div>

          {/* Goal Text */}
          <div
            style={{
              display: "flex",
              fontSize: isSquare
                ? text.length > 75
                  ? "56px"
                  : "68px"
                : text.length > 75
                  ? "44px"
                  : "56px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.025em",
            }}
          >
            {text}
          </div>

          {/* Footer meter & votes */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: isSquare ? "26px" : "22px",
                fontWeight: 700,
              }}
            >
              <span style={{ color: accentColor }}>
                Delulu Level: {level.percent}% ({level.label})
              </span>
              <span>
                {votes} {votes === 1 ? "vote" : "votes"}
              </span>
            </div>

            <div
              style={{
                width: "100%",
                height: isSquare ? "20px" : "16px",
                borderRadius: "999px",
                backgroundColor:
                  theme === "paper"
                    ? "rgba(90, 46, 31, 0.2)"
                    : "rgba(7, 6, 15, 0.55)",
                display: "flex",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${level.percent}%`,
                  height: "100%",
                  borderRadius: "999px",
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    { width, height }
  );

  if (isSquare) {
    response.headers.set(
      "Content-Disposition",
      `attachment; filename="delulu-goal-${id.slice(0, 8)}.png"`
    );
  }

  return response;
}
