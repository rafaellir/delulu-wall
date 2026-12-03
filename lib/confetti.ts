import confetti from "canvas-confetti";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function fireVoteConfetti(originEl?: HTMLElement | null) {
  if (prefersReducedMotion()) return;

  let x = 0.5;
  let y = 0.6;

  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    x = (rect.left + rect.width / 2) / window.innerWidth;
    y = (rect.top + rect.height / 2) / window.innerHeight;
  }

  const colors = ["#ff7ab0", "#ffd23f", "#e8222a", "#fff3d6", "#5b2f9e"];

  // Spiral-inspired 3-angle burst
  const angles = [70, 95, 120];
  angles.forEach((angle, idx) => {
    setTimeout(() => {
      confetti({
        particleCount: 11,
        angle,
        spread: 52,
        startVelocity: 26 + idx * 4,
        scalar: 0.78,
        ticks: 110,
        gravity: 0.9,
        origin: { x, y },
        colors,
        disableForReducedMotion: true,
      });
    }, idx * 45);
  });
}

export function firePassedConfetti() {
  if (prefersReducedMotion()) return;

  const colors = ["#ffd23f", "#e8222a", "#fff3d6", "#ff7ab0"];
  confetti({
    particleCount: 48,
    spread: 85,
    startVelocity: 38,
    scalar: 0.95,
    origin: { x: 0.5, y: 0.45 },
    colors,
    disableForReducedMotion: true,
  });
}
