# CLAUDE.md — QuizMe (rebuild)

> Working guide for Claude Code on this repo. Read this fully before making changes.
> Live v1: https://quizmenow.vercel.app

---

## 1. What we're building

QuizMe is a study platform for students at **** first, then other Nigerian universities.
It turns course material and **past questions (PQs)** into practice, tracks weak spots, and makes
students want to come back every day.

**One-line pitch:** Every past question for your courses, with solutions, in exam mode, on low data.
AI on top for explanations and "give me more like this."

**Who it's for:** Undergrads who study in bursts before tests and exams, often on mobile, often on
expensive or unreliable data, usually in WhatsApp groups with coursemates.

### Product principles (in priority order)
1. **Value in 10 seconds.** Open app → pick course → start practising. No setup wall.
2. **Built for this school.** Course codes, departments, levels (100L–500L), real exam formats.
3. **Low data, works offline.** PWA, cached question sets, small assets, no autoplay video.
4. **Correct over clever.** Wrong answers kill trust. Every question shows its source and verification status.
5. **Fun is the retention engine, not decoration.** Motion and rewards mark real progress, never fake it.
6. **Kind, not guilt-tripping.** Streaks motivate; they must not punish.

---

## 2. ⚠️ Preserve and improve existing features

This is a **rebuild, not a restart**. Before writing new code:

1. **Audit the current codebase.** List every existing route, component, API call, DB table/collection
   and feature in `docs/feature-inventory.md`.
2. **Every existing feature must keep working** after any change, unless I explicitly say to remove it.
3. **Improve, don't just port.** For each existing feature, note one concrete improvement and implement it.
4. If a change would break or remove existing behaviour, **stop and ask first**.
5. Keep existing user data safe. Any schema change ships with a migration and is backward compatible.

### Known v1 features (must survive the rebuild)
| v1 feature | Keep | Improve to |
|---|---|---|
| Landing page (hero, features, how it works) | ✅ | Real screenshots/interactive sample question; school-specific copy; remove unverified "thousands of students" claim until true |
| Sign up / Log in, free account, no card | ✅ | Add Google sign-in + phone/email OTP; onboarding picks department, level, courses |
| AI quizzes from pasted notes, slides, syllabus | ✅ | Support PDF/PPTX/images (OCR); calculation-style questions with step-by-step solutions; "more like this" |
| "Study what matters" (likely topics) | ✅ | Base it on PQ frequency per course + lecturer, show *why* a topic is flagged |
| Progress: strengths and gaps | ✅ | Per-topic mastery bars, spaced repetition queue, "weakest 3 topics" card |
| Dashboard: greeting, streak, avg score, hours this week | ✅ | Real data, streak freeze, weekly goal ring, XP |
| Upcoming exams with countdowns | ✅ | Pull from course timetable; countdown drives a daily revision plan |

---

## 3. Core features (rebuild scope)

### MVP (ship first)
- **Course catalogue:** Faculty → Department → Level → Course code (e.g. EEG 213). Search by code.
- **Past questions bank:** By course + year + semester. Objectives (MCQ) and theory. Solutions with steps.
- **Practice modes:**
  - *Quick practice* — 10 questions, instant feedback.
  - *Exam mode* — real time limit and format (e.g. "40 objectives + answer 4 of 6"), score at the end.
  - *Weak spots* — only topics you keep missing.
- **AI from your materials** (v1 feature, improved).
- **Spaced repetition:** Missed questions return on a schedule (SM-2 or FSRS-lite).
- **Progress + streaks + XP** (see §6).
- **PWA:** Installable, offline question sets, push reminders.

### Next
- **Contribute PQs:** Upload photo of a past paper → OCR → moderation queue → credit + XP for contributor.
- **Verification:** "Verified by N students who passed" badge; report-an-error on every question.
- **Study groups:** Course-level leaderboards, shareable challenge links for WhatsApp.
- **Share cards:** Image card of score/streak to post on WhatsApp status.
- **Lecturer/course-rep tools** (later).

### Not doing (for now)
Video lessons, chat forums, paid tutoring marketplace.

---

## 4. Tech stack

Keep what the repo already uses unless there's a clear reason to change it. v1 is **Next.js** (scaffolded from v0) on **Vercel**.

- **Frontend:** Next.js (App Router), TypeScript (strict), Tailwind CSS, shadcn/ui
- **Motion:** `motion` (Framer Motion) for UI; **Lottie** (`lottie-react` / dotLottie) for celebration moments; Rive later if we add a mascot
- **Backend:** Next.js route handlers / server actions for app logic. If heavy AI/OCR jobs are needed, a separate **FastAPI** service
- **DB/Auth:** Keep the existing provider. If none: Supabase (Postgres + Auth + Storage)
- **AI:** Server-side only, never expose keys. Cache generated questions; don't regenerate on every visit
- **PWA:** `next-pwa` or Serwist; cache course question sets for offline
- **Testing:** Vitest + Testing Library; Playwright for core flows (sign up → pick course → finish quiz)

### Conventions
- Components in `components/`, feature logic in `features/<name>/`, shared utils in `lib/`
- Server components by default; `"use client"` only when needed
- All colours, radii, shadows, durations come from tokens (§5). **No hard-coded hex in components.**
- Mobile first. Test at 360px width.
- Every new feature: loading state, empty state, error state, offline state.

---

## 5. Design system

**Direction:** Playful-confident. Duolingo's warmth and chunky, tappable UI, crossed with Brilliant's
clean, focused problem screens. Bright but not childish. These are uni students, not kids.

**No purple.** Purple reads as generic "AI app." Our identity is **Ember (orange-red) + Gold**, with Ink as the cool counterweight.

### 5.1 Colour tokens

```css
:root {
  /* Brand — Ember (orange-red) */
  --brand-50:  #FFF4EF;
  --brand-100: #FFE4D8;
  --brand-200: #FFC5AD;
  --brand-300: #FF9E7A;
  --brand-400: #FF7A4D;
  --brand-500: #F4511E;   /* primary fill */
  --brand-600: #DB4214;   /* hover */
  --brand-700: #B8330C;   /* pressed edge / brand text on light bg */
  --brand-800: #8F290D;
  --brand-900: #6B210E;
 
  /* Reward — Gold. Streaks, XP, achievements ONLY */
  --accent-300: #FFE27A;
  --accent-400: #FFD23F;
  --accent-500: #FFC107;  /* XP, badges */
  --accent-600: #E0A800;
 
  /* Ink — cool counterweight for headers, dark cards, nav */
  --ink-700: #2A2F4F;
  --ink-800: #1E2240;
  --ink-900: #141731;
 
  /* Semantic */
  --success: #16A34A;  --success-bg: #DCFCE7;
  --danger:  #E11D48;  --danger-bg:  #FFE4EC;  /* crimson-pink, distinct from brand */
  --warning: #F59E0B;  --warning-bg: #FEF3C7;
  --info:    #2563EB;  --info-bg:    #DBEAFE;
 
  /* Neutrals (warm) */
  --bg:        #FFFAF7;
  --surface:   #FFFFFF;
  --surface-2: #F7F1EC;
  --border:    #EDE3DC;
  --text:      #1A1614;
  --text-2:    #5C514B;
  --text-3:    #9A8D85;

  /* Roles */
  --brand-text: var(--brand-700);  /* small brand-coloured text */
  --on-brand:   #FFFFFF;           /* text on an ember fill */
  --elevation:  #E2E8F0;           /* soft drop-shadow colour, e.g. shadow-elevation/80 */
}
 
.dark {
  --bg:        #12100F;
  --surface:   #1B1816;
  --surface-2: #24201D;
  --border:    #342D29;
  --text:      #F7EFEA;
  --text-2:    #BFB2AA;
  --text-3:    #9A8D85;   /* ≥ 5:1 on all dark surfaces (#85776F failed at ~4:1) */
  --brand-500: #FF6A3D;
  --brand-600: #FF8659;
  --brand-700: #C93E12;   /* pressed edge only */

  /* Tints flip dark so tint + text pairs stay readable */
  --brand-50:  #2A1710;
  --brand-100: #3A1E12;
  --brand-200: #5A2A16;
  --brand-800: #FFB89C;
  --brand-900: #FFD9C9;

  /* Semantic: dark tinted backgrounds, lifted foregrounds */
  --success: #4ADE80;  --success-bg: #0E2A1A;
  --danger:  #FB7185;  --danger-bg:  #2A1018;
  --warning: #FBBF24;  --warning-bg: #33240A;
  --info:    #60A5FA;  --info-bg:    #12213F;

  /* Roles */
  --brand-text: #FF8659;
  --on-brand:   #12100F;  /* white on #FF6A3D is only 2.85:1 */
  --elevation:  #000000;  /* light shadows read as white halos on dark surfaces */
}
```
 
**Colour rules**
- **Ember = action.** Primary buttons, links, progress, selected states.
- **Gold = reward.** XP, badges, achievements. Never use gold for normal buttons, so rewards stay special.
- **Streak flame** = gradient gold → ember (`--accent-400` → `--brand-500`). It's the one place both meet.
- **Ink** for the nav bar, hero blocks and dark "exam mode" screens, so the UI isn't orange everywhere.
- **Green / crimson = right / wrong only.** Never use ember for errors, or students can't tell
  "selected" from "wrong." Always pair with an icon (✓ / ✕) and text, never colour alone.
- **Text on ember:** use `--on-brand` (white in light, near-black in dark), **bold, ≥ 18px** only
  (white on light ember is ~3.5:1, which passes only as large text). For small brand-coloured text use
  `--brand-text` (`text-brand-text`), never raw `--brand-700`, which is the pressed edge in dark mode.
- Contrast: body text ≥ 4.5:1, large text ≥ 3:1. Check both themes.
- Ship dark mode from day one. Students study at night.
 
### 5.2 Typography
- **Display / headings:** `Nunito` (800/900). Rounded, friendly, Duolingo-ish without copying their font.
- **Body / UI:** `Inter` (400/500/600).
- **Math / code:** `JetBrains Mono`; render equations with **KaTeX**.
- Scale (px): 12 · 14 · 16 · 18 · 20 · 24 · 30 · 36 · 48. Body 16, line-height 1.5.
- Load via `next/font`, subset Latin, `display: swap`.

### 5.3 Shape, spacing, depth
- Spacing: 4px base (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).
- Radius: `--r-sm: 8px` · `--r-md: 12px` · `--r-lg: 16px` · `--r-xl: 24px` · pills `999px`.
- **Chunky "pressable" buttons** (Duolingo-style 3D):
  ```css
  .btn-primary {
    background: var(--brand-500);
    box-shadow: 0 4px 0 var(--brand-700);
    border-radius: var(--r-lg);
    transition: transform 80ms, box-shadow 80ms;
  }
  .btn-primary:active { transform: translateY(4px); box-shadow: 0 0 0 var(--brand-700); }
  ```
- Cards: `--surface`, 1px `--border`, `--r-lg`, soft shadow `0 1px 2px rgb(0 0 0 / .04)`.
- Tap targets ≥ 44×44px. Answer options are full-width cards, not tiny radio buttons.

### 5.4 Screen patterns
- **Question screen (Brilliant-style focus):** one question per screen, progress bar on top, big answer
  cards, sticky "Check" button at the bottom. Nothing else on screen.
- **Feedback sheet:** after Check, a bottom sheet slides up. Green with "Nice!" or red with the correct
  answer + short explanation + "Why?" to expand full steps.
- **Dashboard:** greeting → streak + weekly goal ring → "Continue" card (one tap back into practice) →
  upcoming exams → weakest topics.
- **Empty states:** friendly illustration + one clear action. Never a blank screen.
- Icons: `lucide-react`, 1.75 stroke.

---

## 6. Motion and retention

Motion principles (adapted from Duolingo's motion team):
1. **Make people feel something.** Celebrate real wins.
2. **Find a rhythm.** Every animation has a beat: anticipation → action → settle.
3. **Get to the point.** Never make a student wait for an animation. Taps are always instant; celebrations are skippable.
4. **State-driven, not decorative.** Animations react to what happened (right, wrong, streak, level-up), not loop for fun.

### 6.1 Motion tokens
```ts
export const motionTokens = {
  dur: { instant: 0.08, fast: 0.15, base: 0.25, slow: 0.4, celebrate: 1.2 },
  ease: {
    out: [0.16, 1, 0.3, 1],
    inOut: [0.65, 0, 0.35, 1],
  },
  spring: {
    snappy: { type: "spring", stiffness: 500, damping: 30 },
    bouncy: { type: "spring", stiffness: 400, damping: 15 },
    gentle: { type: "spring", stiffness: 200, damping: 25 },
  },
};
```

### 6.2 Micro-interactions (every session)
| Moment | Animation |
|---|---|
| Tap answer | Card scales 0.97 → 1 (snappy spring), border turns ember (`--brand-500`) |
| Correct | Card pulses green, ✓ pops in (bouncy), +XP chip floats up and fades, light haptic (`navigator.vibrate(10)`) |
| Wrong | Horizontal shake (3 × 6px, 300ms), correct answer highlights green |
| Progress bar | Fills with spring; a shine sweeps across on each correct answer |
| Combo (3+ right in a row) | "🔥 3 in a row!" badge bounces in; progress bar glows gold (`--accent-400`) |
| Page transitions | Fade + 8px slide, 200ms. No full-page spinners: use skeletons |

### 6.3 Celebration moments (rare = special)
| Moment | Animation |
|---|---|
| Session complete | Score counts up from 0, accuracy ring draws in, XP total ticks up, light confetti (Lottie or `canvas-confetti`, ≤ 1.5s) |
| Streak extended | Flame grows with a bounce, number flips up (odometer style), gold glow |
| New personal best / level up | Full-screen card with burst, shareable as image |
| Topic mastered | Topic bar fills to 100% and turns into a badge |
| Exam-mode finish | Calm, serious: score reveal + predicted grade band. No confetti if the score is poor; show "here's your plan" instead |

### 6.4 Retention loop (keep it healthy)
- **Daily goal:** small and achievable (default 10 questions or 5 minutes). Student can change it.
- **Streaks with mercy:** 1 free **streak freeze** per week (earned, not bought). Show "Weekend mode" option.
  Research shows breaking a long streak can make users quit entirely, so soften the break:
  "You studied 12 days straight. Let's start a new run 💪", never "You lost your streak."
- **Weekly goal ring** resets every Monday. Gives a fresh win every week even if the daily streak breaks.
- **Spaced repetition queue:** "5 questions due today" is the main reason to open the app.
- **Exam countdown:** "EEG 213 in 9 days, 3 topics left to cover." Urgency from real deadlines, not fake ones.
- **Course leaderboards** (opt-in, weekly reset, among coursemates).
- **Push notifications:** max 1/day, at the student's chosen time, always useful ("4 due questions on Fourier series"). Easy to turn off.
- **No dark patterns:** no fake timers, no guilt-trip mascots, no paywalling the streak.

### 6.5 Performance and accessibility rules for motion
- Animate only `transform` and `opacity`.
- Respect `prefers-reduced-motion`: replace movement with fades, disable confetti and shake.
- Lottie files < 60KB each, lazy-loaded. No animation libraries on the critical path.
- Target: Lighthouse mobile ≥ 90, LCP < 2.5s on a mid-range Android over 3G.

---

## 7. Content and data rules
- Every question stores: `course_code`, `year`, `semester`, `type` (mcq/theory/calc), `topic`, `source`
  (`pq` / `ai` / `contributed`), `verified_count`, `reports`.
- AI-generated questions are **labelled as AI** and can be reported. Never present AI output as a real PQ.
- Math in questions and solutions uses LaTeX, rendered with KaTeX.
- Uploaded PQ images: strip EXIF, store compressed, keep originals private.
- Copy tone: short, warm, Nigerian-student-friendly, plain English. No corporate speak.

---

## 8. How to work in this repo (instructions for Claude)
1. Read this file and `docs/feature-inventory.md` before any task.
2. For anything bigger than a small fix, write a short plan first and wait for approval.
3. Preserve existing features (§2). Run the existing tests before and after changes.
4. Use the tokens in §5–6. If a token is missing, add it to the token file, not inline.
5. Every UI change: check mobile (360px), dark mode, reduced motion, and offline.
6. Keep PRs small and focused. One feature per PR.
7. Don't add new dependencies without saying why and checking bundle size.
8. Never commit secrets. AI keys live in env vars, server-side only.
9. When unsure about product direction, ask. Don't guess.

---

## 9. Design references
- **Duolingo:** chunky buttons, celebration motion, streak mechanics, "fun and motivation company" mindset
- **Brilliant:** one-problem-per-screen focus, interactive feedback, learn by doing
- **Anki / FSRS:** spaced repetition scheduling
- **Linear:** speed, keyboard shortcuts, crisp transitions (for desktop)
- **Streak research:** Yu-kai Chou on streak burnout; The Decision Lab on "streak creep"