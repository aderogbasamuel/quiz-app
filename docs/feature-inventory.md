# QuizMe Feature Inventory

Audit date: 2026-12-06

This document records the existing application before any rebuild work. It is an inventory of current behavior, not a proposed roadmap.

## Application summary

QuizMe is a browser-first study app that generates multiple-choice quizzes and flashcards from pasted study material or text extracted from PDFs. It stores PDFs, quizzes, flashcard decks, exam deadlines, and quiz results in the browser. Authentication is demo-only and also uses browser storage.

## Routes

| Route | Page/component | Existing behavior |
|---|---|---|
| `/` | `app/page.tsx` | Public marketing landing page with navigation, hero, a sample dashboard preview, feature cards, three-step explanation, CTA, and footer. |
| `/login` | `app/login/page.tsx` + `AuthForm` | Local demo login form; validates input and redirects to `/dashboard` after a successful browser-stored login. |
| `/signup` | `app/signup/page.tsx` + `AuthForm` | Local demo account creation form; validates input, creates a browser-stored account, and redirects to `/dashboard`. |
| `/dashboard` | `app/dashboard/page.tsx` | Authenticated app dashboard with greeting, streak, quiz count, average score, next exam, activity heatmap, PDF library, upcoming exams, today's focus, and quick links. |
| `/quiz` | `app/quiz/page.tsx` | Quiz setup, AI generation, saved quiz selection, one-question-at-a-time answering, instant answer feedback, results, weak-topic display, and missed-question retry. |
| `/flashcards` | `app/flashcards/page.tsx` + `SimpleToolPage` | Flashcard generation, card flipping, previous/next controls, and saving decks. |
| `/likely-questions` | `app/likely-questions/page.tsx` + `SimpleToolPage` | Paste a past-question set and receive repeated-topic frequency plus estimated questions to review. |
| `/planner` | `app/planner/page.tsx` + `SimpleToolPage` | Add exam course/type/date entries and display countdowns plus a generic daily study suggestion. |
| `/progress` | `app/progress/page.tsx` + `SimpleToolPage` | Average score, quiz count, score-history chart, and a deduplicated weak-topic list. |
| `/api/generate` | `app/api/generate/route.ts` | Server POST route for AI quiz, flashcard, and likely-question generation. |

The landing page also uses in-page anchors `#features` and `#how-it-works`; these are page sections, not separate routes.

## Components

### App-level and layout components

| Component | Location | Existing behavior |
|---|---|---|
| `RootLayout` | `app/layout.tsx` | Loads Inter and Plus Jakarta Sans, sets metadata/viewports, imports global styles, and enables Vercel Analytics in production. |
| `Home` | `app/page.tsx` | Public landing page and its marketing sections. |
| `AuthForm` | `components/auth-form.tsx` | Shared login/signup form for local demo authentication, including validation and errors. |
| `AppShell` | `components/app-shell.tsx` | Responsive navigation shell, auth redirect, desktop/mobile navigation, active-page state, user identity, logout, and sidebar streak card. |
| `SectionHeading` | `components/app-shell.tsx` | Reusable page eyebrow/title/description heading. |
| `StreakCard` | `components/app-shell.tsx` | Computes and shows the current quiz streak in the sidebar. |
| `StudyHeatmap` | `components/study-heatmap.tsx` | 20-week quiz activity heatmap with month/day labels and hover tooltips. |
| `PdfUpload` | `components/pdf-upload.tsx` | PDF picker, size/type validation, in-browser text extraction, browser storage, document list, and delete actions. |
| `SimpleToolPage` | `components/feature-page.tsx` | Dispatches a tool route to its matching flashcards, likely-question, planner, or progress implementation. |
| `ToolFrame` | `components/feature-page.tsx` | Wraps tool pages in `AppShell` and `SectionHeading`. |
| `ErrorMessage` | `components/feature-page.tsx` | Shared tool error panel with a retry action. |
| `Flashcards` | `components/feature-page.tsx` | Internal flashcard deck creator and reviewer. |
| `LikelyQuestions` | `components/feature-page.tsx` | Internal pasted-PQ analyzer UI. |
| `Planner` | `components/feature-page.tsx` | Internal exam-entry and countdown UI. |
| `Progress` | `components/feature-page.tsx` | Internal quiz-history chart and weak-topic UI. |
| `Button` | `components/ui/button.tsx` | Reusable Base UI/shadcn-style button primitive with variant and size props. |

### Route wrappers

| Component | Location |
|---|---|
| `LoginPage` | `app/login/page.tsx` |
| `SignupPage` | `app/signup/page.tsx` |
| `Dashboard` | `app/dashboard/page.tsx` |
| `QuizPage` | `app/quiz/page.tsx` |
| `Flashcards page` | `app/flashcards/page.tsx` |
| `Likely questions page` | `app/likely-questions/page.tsx` |
| `Planner page` | `app/planner/page.tsx` |
| `Progress page` | `app/progress/page.tsx` |

## Features

### Public landing page
- Product positioning and hero copy.
- Navigation to Features, How it works, Log in, and Sign up.
- Static sample dashboard cards for streak, average score, hours, and upcoming exams.
- Feature and process sections.
- CTA and footer.

### Demo authentication
- Browser-local account sign-up.
- Browser-local login and logout.
- Name, email, and plaintext-password storage in demo local data.
- Session stored as a browser-local user.
- Auth guard on application shell routes.
- No server account, OAuth, OTP, password reset, or cross-device session.

### PDF study library
- Accept PDF files up to 20 MB.
- Reject non-PDF files and oversized PDFs.
- Extract text in the browser with `pdfjs-dist`.
- Reject image-only/scanned PDFs when no text is found.
- Store PDF metadata in `localStorage` and PDF text/file blobs in IndexedDB.
- Display document name and page count.
- Delete a document and its associated quizzes/decks/file/text data.

### AI quiz generation
- Create 5, 10, or 15 MCQs.
- Use a saved PDF document or pasted notes.
- Include course name and source text in the generation request.
- Validate model output before use.
- Four answer choices per question.
- Track correct index, explanation, and topic.
- Save generated quizzes and allow retakes.
- Limit saved quizzes to the 30 most recent entries.
- Lock answers after the first choice.
- Show correct/wrong feedback and a short explanation.
- One question per screen with progress.
- Calculate final score and percentage.
- Save quiz results and weak topics.
- Retry only missed questions.

### Flashcards
- Generate flashcards from pasted notes and an optional course name.
- Flip cards to reveal definitions.
- Move backward and forward.
- Save generated decks locally.
- Show the first four saved decks in the creator.

### Likely/past-question topics
- Accept pasted past questions.
- Call the AI API for repeated topic frequency and estimated questions.
- Display frequency bars and up to five likely questions.
- Explicitly label results as estimates rather than predictions.

### Exam study planner
- Add an exam by course, type, and date.
- Display countdowns and dates.
- Show a generic 25-minute weak-topic study suggestion.
- Exam entries persist locally.

### Progress
- Aggregate quiz count and average percentage.
- Render the 12 most recent quiz scores as a bar chart.
- Aggregate all weak topics from quiz results.
- Surface a weak-topic list.
- Saved quiz results are kept in local storage, capped at 50 entries.

### Dashboard
- Personalized greeting.
- Current streak and best streak.
- Quizzes taken.
- Average score.
- Next exam countdown.
- 20-week quiz activity heatmap.
- PDF library.
- Upcoming exam list.
- "Today's focus" CTA.
- Quick links to quiz, flashcards, likely questions, and planner.

### Streak and activity
- Quiz completion is the only activity counted.
- Current streak counts today if studied today, otherwise yesterday as the grace starting point.
- Best streak is computed as the longest consecutive run of study days.
- Heatmap uses the user's local date.

### Navigation and layout
- Responsive desktop sidebar and mobile drawer.
- Active-route highlighting.
- Auth redirect to login when no local session exists.
- Responsive page headers.
- Logout action.
- Sidebar streak card hidden at low viewport heights.

## API calls

| Call | Location | Method | Purpose |
|---|---|---|---|
| `POST /api/generate` | `app/quiz/page.tsx`, `components/feature-page.tsx` | POST | Send study material and requested generation type/count to the server route. |
| Gemini `generateContent` | `app/api/generate/route.ts` | POST to `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` | Generate quiz questions, flashcards, or likely-topic output. |

Existing external requests use server-side environment variables for the Gemini API key and model list. The browser never receives the API key.

AI route behavior:
- `GEMINI_API_KEY` and `GEMINI_MODEL` are required.
- Busy/rate-limit responses (`503`/`429`) are retried twice per model.
- The route waits 1 second, then 2 seconds between model retries.
- It can fall back across comma-separated model names.
- Non-retryable provider errors stop immediately.
- JSON may be wrapped in markdown/code fences or include surrounding text; the route strips code fences and extracts the outer array/object.
- Quiz and flashcard output is returned as JSON.
- Notes must contain at least 100 characters.
- Generation count is coerced to a number and capped at 20.
- Study notes are truncated to 12,000 characters server-side.
- Route max duration is 30 seconds.

## Data models

TypeScript models are defined in `lib/study-storage.ts` and `lib/local-auth.ts`.

| Model | Fields | Storage |
|---|---|---|
| `LocalUser` | `id`, `name`, `email` | `quizme_user` session entry; also referenced in `quizme_local_users` |
| `StoredUser` | `id`, `name`, `email`, `password` | Browser `localStorage` under `quizme_local_users` |
| `StudyDocument` | `id`, `name`, `size`, `pages`, `chars`, `createdAt` | Browser `localStorage` under `quizme_documents` |
| `QuizQuestion` | `question`, `options[4]`, `answer`, `explanation`, `topic` | Nested inside `Quiz` in browser `localStorage` |
| `Quiz` | `id`, `documentId?`, `course`, `questions[]`, `createdAt` | Browser `localStorage` under `quizme_quizzes` |
| `QuizResult` | `id`, `quizId?`, `documentId?`, `course`, `score`, `total`, `weakTopics[]`, `createdAt` | Browser `localStorage` under `quizme_results` |
| `Exam` | `id`, `course`, `date`, `type` | Browser `localStorage` under `quizme_exams` |
| `FlashcardDeck` | `id`, `name`, `documentId?`, `cards[{term, definition}][]`, `createdAt` | Browser `localStorage` under `quizme_decks` |
| `DayCounts` | Record of local `YYYY-MM-DD` keys to quiz-completion counts | Derived in memory from `QuizResult[]`; not persisted separately |
| `Card` | `term`, `definition` | In-memory/generated flashcard data |

## Browser storage

### localStorage keys

| Key | Contents | Retention behavior |
|---|---|---|
| `quizme_local_users` | Demo users including plaintext passwords | Never auto-cleared; cleared only by browser-data reset/manual removal |
| `quizme_user` | Current local demo session | Removed on logout |
| `quizme_documents` | `StudyDocument[]` metadata | Deleted individually from the PDF library |
| `quizme_quizzes` | `Quiz[]` | Capped at 30 entries; document deletion removes linked quizzes |
| `quizme_results` | `QuizResult[]` | Capped at 50 entries; document deletion does not remove results |
| `quizme_exams` | `Exam[]` | No delete or edit UI exists |
| `quizme_decks` | `FlashcardDeck[]` | No individual delete UI exists |

### IndexedDB

`idb-keyval` stores full PDF text and file blobs outside `localStorage`.

| IndexedDB key | Contents |
|---|---|
| `doc-text:{documentId}` | Extracted PDF text |
| `doc-file:{documentId}` | Original PDF blob |

Deleting a document removes both IndexedDB entries and the related local-storage metadata/quizzes/decks.

## Third-party and platform integrations

- Next.js App Router and React.
- Vercel hosting and Vercel Analytics.
- Google Gemini-compatible Generative Language API and Gemma model names.
- `pdfjs-dist` for browser text extraction.
- `idb-keyval` for IndexedDB.
- `lucide-react` icons.
- Tailwind CSS and shadcn/Base UI button primitives.
- Inter and Plus Jakarta Sans via `next/font/google`.

## Static assets

The `public/` directory contains:
- `pdf.worker.min.mjs`
- `icon.svg`
- `icon-light-32x32.png`
- `icon-dark-32x32.png`
- `apple-icon.png`
- Placeholder SVG/JPG/PNG/logo assets

## Current validation and limits

- Authentication requires name for sign-up, and email/password for both modes; password length is not enforced by the current UI or local-auth code.
- Quiz notes require at least 100 characters.
- Flashcard and likely-question tools require non-empty text in their primary text field.
- Planner requires course and date.
- PDF files must be PDF format and no larger than 20 MB.
- Flashcard creation and quiz generation show loading and error states.
- Quiz API output is cleaned and validated on the client.
- `localStorage` write failures are surfaced for study data, but auth writes do not have equivalent guarded error handling.
- No PWA manifest/service worker is present in the inventoried application.
- No server database, real authentication provider, migration system, or cross-device sync is present.
