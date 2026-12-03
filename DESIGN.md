# Delulu Wall — Design System (`DESIGN.md`)

## 1. Aesthetic Direction & World
**Theme:** *Midnight Carnival meets Anime Sticker Book.*
A dreamy, slightly unhinged, confident night-sky world built dark-first (`#07060f`). Every goal card feels like a tangible, die-cut vinyl/paper sticker pinned to a nocturnal sky canvas—complete with a chunky dark-brown outline (`#5a2e1f`), subtle deterministic tilt (`-3°` to `+3°`), tactile drop shadow, and subtle paper/film grain.

**Mascot — Delulu:**
A black cat (`#050505`) with rounded ears, bright-red inner ears (`#e8222a`), huge white hypnotic spiral eyes that track the visitor's pointer and continuously spin, thin curved white eyebrows, three thin brown whiskers per side, a red collar (`#e8222a`), and a dark-brown outline (`#5a2e1f`). No mouth, no nose.

**Primary Design Target:**
Mobile first (`390px`), where visitors arrive from X on their phone, scaling gracefully to tablet (`768px`) and desktop (`1440px`).

---

## 2. Color Tokens (CSS Variables)

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--ink` | `#07060f` | Primary deep-night canvas background |
| `--indigo` | `#12104a` | Elevated night-sky surface & Dusk card base |
| `--violet` | `#5b2f9e` | Cosmic card base, glow accents, active tab pills |
| `--pink` | `#ff7ab0` | Interactive highlights, dreamy halo glow, focus rings |
| `--red` | `#e8222a` | Delulu collar/ears, "Reality Check Passed" stamp, alerts |
| `--cream` | `#fff3d6` | Primary readable text on dark surfaces & Paper sticker base |
| `--gold` | `#ffd23f` | Legendary level, passed sparkles, achievement accents |
| `--brown` | `#5a2e1f` | Signature sticker border (`3px`) and Delulu mascot outline |

### Card Themes (3 Sticker Variants)
1. **Dusk (`dusk`)** — Midnight indigo (`#12104a` to `#1c1763`), `#fff3d6` cream ink, `#ff7ab0` pink accent border/glow, `#5a2e1f` outer sticker stroke.
2. **Cosmic (`cosmic`)** — Deep royal violet (`#5b2f9e` to `#2b165e`), `#fff3d6` cream ink, `#ffd23f` gold starlight accent, `#5a2e1f` outer sticker stroke.
3. **Paper (`paper`)** — Warm vintage sticker cream (`#fff3d6` to `#f4e2ba`), `#07060f` deep ink text, `#e8222a` / `#5b2f9e` accents, `#5a2e1f` outer sticker stroke.

All text/background pairs meet WCAG AA contrast (>= 4.5:1 for body, >= 3:1 for large display type).

---

## 3. Typography (`next/font/google`)
- **Display & Body:** `Bricolage Grotesque` (`--font-bricolage`) — expressive, slightly quirky grotesk with tight display tracking.
- **Metadata & Meters:** `JetBrains Mono` (`--font-mono`) — crisp uppercase tags, vote counters, character limits, timestamps, and Delulu Level readouts.

### Type Scale
| Role | Font | Size (Mobile -> Desktop) | Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Hero Headline | Bricolage Grotesque | `2.5rem` -> `4.25rem` | `0.98` | `-0.035em` | `800` |
| Section Title | Bricolage Grotesque | `1.5rem` -> `2rem` | `1.1` | `-0.025em` | `700` |
| Goal Card Text (Short `<=50`) | Bricolage Grotesque | `1.375rem` -> `1.625rem` | `1.18` | `-0.02em` | `700` |
| Goal Card Text (Long `>50`) | Bricolage Grotesque | `1.125rem` -> `1.25rem` | `1.26` | `-0.015em` | `700` |
| Goal Detail `/g/[id]` | Bricolage Grotesque | `1.875rem` -> `2.75rem` | `1.1` | `-0.03em` | `800` |
| Body / Subline | Bricolage Grotesque | `0.95rem` -> `1.125rem` | `1.5` | `-0.01em` | `400/500` |
| Mono Label / Meter | JetBrains Mono | `0.75rem` (`12px`) | `1.2` | `0.06em` | `500/700` |

---

## 4. Spacing, Radii & Sticker Physics
- **Container max width:** `1200px` centered, horizontal padding `16px` (`390px`), `24px` (`768px`), `32px` (`1440px`).
- **Masonry Grid:** CSS `columns-1 sm:columns-2 lg:columns-3` with `gap-5` (`20px`) / `gap-6` (`24px`) and `break-inside: avoid` so cards pack organically like a sticker board without clipping rotations.
- **Card Padding:** `20px` (`p-5`) on mobile, `24px` (`p-6`) on desktop.
- **Sticker Border & Shadow:**
  - `border: 3px solid #5a2e1f`
  - `border-radius: 24px`
  - `box-shadow: 0 10px 0 rgba(90, 46, 31, 0.85), 0 20px 36px rgba(7, 6, 15, 0.65)`
  - Deterministic rotation per card ID: `-2.6deg` to `+2.6deg` (applied cleanly with outer margin breathing room so borders never clip).

---

## 5. Atmospheric Backdrop Layers
1. **Base Ink:** `#07060f` solid.
2. **Drifting Gradient Clouds:** Two slow-moving (`28s–36s`) low-opacity radial nebula blobs (`#12104a`, `#5b2f9e`, `#ff7ab0` at `10%–18%` opacity).
3. **Starfield:** Crisp SVG / CSS twilight stars with subtle twinkle keyframes (paused under `prefers-reduced-motion`).
4. **Film & Paper Grain:** Fixed `pointer-events-none` SVG fractalNoise overlay (`opacity: 0.045`) + subtle paper grain inside cards.

---

## 6. Component Inventory
1. `NightSkyBackdrop` — Layered nebula clouds, twinkling starfield, and subtle film grain overlay.
2. `DeluluFace` — Interactive SVG mascot with pointer-tracking spiral eyes, continuous CSS spiral spin (`transform-box: fill-box; transform-origin: center`), and `variant`: `'default' | 'happy' | 'dizzy'`.
3. `DeluluMeter` — SVG hypnotic spiral gauge filling `0–100` based on votes + status, displaying tier label (`Mildly delulu` `0–29`, `Certified delulu` `30–79`, `Legendary delulu` `80–100`) with spring fill animation.
4. `GoalStickerCard` — Core sticker card with deterministic tilt, theme surface (`dusk` / `cosmic` / `paper`), reactive `DeluluFace`, `DeluluMeter`, vote action, share link, report action, and `"Reality Check Passed"` stamp overlay.
5. `RealityStamp` — Angled red rubber stamp (`REALITY CHECK PASSED`) with slam spring animation, gold sparkles, and subtle container shake when triggered.
6. `GoalComposer` — Hero submission form with 140-char counter, `@handle` input, 3 live-swatch theme buttons (`Dusk`, `Cosmic`, `Paper`), inline moderation feedback, and synchronized live `GoalStickerCard` preview.
7. `WallFeed` — Tabbed masonry wall (`Trending`, `New`, `Passed`), pagination (`Load more`), skeleton loaders, empty state, and error recovery state.
8. `GoalDetailView` — Dedicated `/g/[id]` showcase with oversized sticker card, Vote CTA, Share on X, Download `1080×1080` PNG, Copy Link, and author-only `"Mark as achieved"` button unlocked via `manageToken` in `localStorage`.
9. `AdminPanel` — `/admin` moderation queue protected by `ADMIN_SECRET` with Unhide and Delete controls.
10. `SiteFooter` — Compact footer with X/project links, disclaimer (`"Delulu is a memecoin and a meme. Nothing here is financial advice."`), and optional `NEXT_PUBLIC_CA` copy button.

---

## 7. Motion Rules (Framer Motion & Reduced Motion)
- **Spring Presets:**
  - Tactile button squish: `whileTap={{ scale: 0.94 }}`, `transition={{ type: "spring", stiffness: 520, damping: 24 }}`
  - Card hover lift: `whileHover={{ y: -6, rotate: 0, scale: 1.015 }}`, `transition={{ type: "spring", stiffness: 320, damping: 22 }}`
  - Stamp slam: `initial={{ scale: 2.2, opacity: 0, rotate: -18 }}`, `animate={{ scale: 1, opacity: 1, rotate: -8 }}`, `transition={{ type: "spring", stiffness: 420, damping: 18 }}`
  - Confetti burst on vote: `canvas-confetti` using brand colors (`#ff7ab0`, `#ffd23f`, `#e8222a`, `#fff3d6`) originating from the vote button coordinates.
- **`prefers-reduced-motion`:**
  - Read via Framer Motion `useReducedMotion()` and CSS `@media (prefers-reduced-motion: reduce)`.
  - Disables cursor eye-tracking, spiral spinning, confetti bursts, screen-shake, cloud drift, and twinkle animations while keeping instant clear state changes.
