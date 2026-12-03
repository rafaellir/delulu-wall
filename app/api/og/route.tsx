import { ImageResponse } from "next/og";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px",
          backgroundColor: "#07060f",
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(91,47,158,0.55) 0%, transparent 55%), radial-gradient(circle at 82% 75%, rgba(255,122,176,0.28) 0%, transparent 50%)",
          color: "#fff3d6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              padding: "12px 24px",
              borderRadius: "999px",
              border: "3px solid #5a2e1f",
              backgroundColor: "#12104a",
            }}
          >
            <svg width="48" height="38" viewBox="270 390 540 430">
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
                d="M432 772 Q540 805 648 772"
                fill="none"
                stroke="#e8222a"
                strokeWidth="24"
                strokeLinecap="round"
              />
            </svg>
            <span
              style={{
                fontSize: "24px",
                fontWeight: 800,
                letterSpacing: "0.08em",
                color: "#fff3d6",
              }}
            >
              DELULU WALL
            </span>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "2px solid #ffd23f",
              color: "#ffd23f",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            MIDNIGHT STICKER BOOK
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "74px",
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            What&apos;s your most delulu goal?
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "30px",
              color: "rgba(255, 243, 214, 0.8)",
            }}
          >
            Pin your wildest ambition. Vote on the wall. Slam the Reality Check Passed stamp.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "14px 26px",
              borderRadius: "20px",
              border: "3px solid #5a2e1f",
              backgroundColor: "#12104a",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            Run a marathon without training
          </div>
          <div
            style={{
              display: "flex",
              padding: "14px 26px",
              borderRadius: "20px",
              border: "3px solid #5a2e1f",
              backgroundColor: "#fff3d6",
              color: "#07060f",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            Get into Stanford
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
