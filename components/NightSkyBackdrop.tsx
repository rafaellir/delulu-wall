"use client";

const STARS = [
  { x: 6, y: 8, r: 1.8, delay: "0s", sparkle: true },
  { x: 14, y: 22, r: 1.2, delay: "1.1s", sparkle: false },
  { x: 24, y: 12, r: 2.2, delay: "2.3s", sparkle: true },
  { x: 35, y: 6, r: 1.1, delay: "0.7s", sparkle: false },
  { x: 48, y: 15, r: 1.4, delay: "3.1s", sparkle: false },
  { x: 62, y: 7, r: 2.0, delay: "1.8s", sparkle: true },
  { x: 74, y: 19, r: 1.2, delay: "0.4s", sparkle: false },
  { x: 86, y: 11, r: 2.1, delay: "2.7s", sparkle: true },
  { x: 93, y: 27, r: 1.3, delay: "1.5s", sparkle: false },
  { x: 9, y: 44, r: 1.4, delay: "2.1s", sparkle: false },
  { x: 19, y: 58, r: 2.0, delay: "0.9s", sparkle: true },
  { x: 31, y: 72, r: 1.1, delay: "3.4s", sparkle: false },
  { x: 43, y: 49, r: 1.2, delay: "1.2s", sparkle: false },
  { x: 56, y: 63, r: 1.9, delay: "2.6s", sparkle: true },
  { x: 69, y: 41, r: 1.2, delay: "0.5s", sparkle: false },
  { x: 81, y: 54, r: 1.7, delay: "1.9s", sparkle: true },
  { x: 91, y: 68, r: 1.3, delay: "2.9s", sparkle: false },
  { x: 12, y: 86, r: 1.8, delay: "1.4s", sparkle: true },
  { x: 28, y: 92, r: 1.1, delay: "0.2s", sparkle: false },
  { x: 51, y: 84, r: 1.4, delay: "2.4s", sparkle: false },
  { x: 76, y: 89, r: 2.0, delay: "1.0s", sparkle: true },
  { x: 89, y: 82, r: 1.2, delay: "3.0s", sparkle: false },
];

export default function NightSkyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07060f]"
    >
      {/* Top deep-indigo & violet drifting nebula clouds */}
      <div
        className="animate-cloud-a absolute -top-36 -left-24 h-[520px] w-[520px] rounded-full opacity-45 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, rgba(91,47,158,0.65) 0%, rgba(18,16,74,0.45) 55%, transparent 75%)",
        }}
      />
      <div
        className="animate-cloud-b absolute top-16 -right-24 h-[480px] w-[480px] rounded-full opacity-35 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,122,176,0.34) 0%, rgba(91,47,158,0.4) 48%, transparent 74%)",
        }}
      />
      <div
        className="animate-cloud-a absolute bottom-[-180px] left-1/3 h-[540px] w-[620px] rounded-full opacity-30 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(18,16,74,0.85) 0%, rgba(91,47,158,0.35) 50%, transparent 75%)",
        }}
      />

      {/* Twinkling starfield */}
      <svg
        className="absolute inset-0 h-full w-full opacity-80"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {STARS.map((s, idx) =>
          s.sparkle ? (
            <g
              key={idx}
              className="animate-twinkle"
              style={{ animationDelay: s.delay }}
              transform={`translate(${s.x}, ${s.y})`}
            >
              <path
                d={`M0 -${s.r * 0.45} L${s.r * 0.12} -${s.r * 0.12} L${s.r * 0.45} 0 L${s.r * 0.12} ${s.r * 0.12} L0 ${s.r * 0.45} L-${s.r * 0.12} ${s.r * 0.12} L-${s.r * 0.45} 0 L-${s.r * 0.12} -${s.r * 0.12} Z`}
                fill={idx % 3 === 0 ? "#ffd23f" : "#fff3d6"}
              />
            </g>
          ) : (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r * 0.14}
              fill={idx % 2 === 0 ? "#ff7ab0" : "#fff3d6"}
              className="animate-twinkle"
              style={{ animationDelay: s.delay }}
            />
          )
        )}
      </svg>

      {/* Subtle film grain overlay */}
      <svg className="absolute inset-0 h-full w-full opacity-[0.045] mix-blend-screen">
        <filter id="delulu-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#delulu-film-grain)" />
      </svg>
    </div>
  );
}
