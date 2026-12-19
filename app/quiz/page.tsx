"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, RotateCcw, Sparkles, X } from "lucide-react"

import { AppShell, SectionHeading } from "@/components/app-shell"
import { AnswerOption, type AnswerOptionState } from "@/components/ui/answer-option"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "@/components/ui/progress-bar"
import { FeedbackSheet } from "@/components/ui/feedback-sheet"
import { QuitModal } from "@/components/ui/quit-modal"
import { AccuracyRing } from "@/components/ui/accuracy-ring"
import { XPChip } from "@/components/ui/xp-chip"
import { MathText } from "@/components/ui/math-text"
import { getDocText } from "@/lib/file-store"
import { getDocuments, getQuizzes, saveQuiz, saveQuizResult, type Quiz, type QuizQuestion, type StudyDocument } from "@/lib/study-storage"
import { useReducedMotion } from "motion/react"

function cleanQuestions(raw: unknown, fallbackTopic: string): QuizQuestion[] {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item) => {
    const q = item as Record<string, unknown>
    const options = Array.isArray(q.options) ? q.options.map(String) : []
    const answer = Number(q.answer ?? q.correctIndex)
    if (typeof q.question !== "string" || options.length !== 4 || !Number.isInteger(answer) || answer < 0 || answer > 3) return []
    return [{
      question: q.question,
      options,
      answer,
      explanation: typeof q.explanation === "string" ? q.explanation : "",
      topic: typeof q.topic === "string" && q.topic ? q.topic : fallbackTopic,
    }]
  })
}

export default function QuizPage() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [documents, setDocuments] = useState<StudyDocument[]>([])
  const [savedQuizzes, setSavedQuizzes] = useState<Quiz[]>([])
  const [documentId, setDocumentId] = useState("")
  const [course, setCourse] = useState("")
  const [notes, setNotes] = useState("")
  const [count, setCount] = useState(10)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [checked, setChecked] = useState(false)
  const [finished, setFinished] = useState(false)
  const [review, setReview] = useState(false)
  const [quitOpen, setQuitOpen] = useState(false)
  const [combo, setCombo] = useState(0)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setDocuments(getDocuments())
    const loadedQuizzes = getQuizzes()
    setSavedQuizzes(loadedQuizzes)
    const quizId = new URLSearchParams(window.location.search).get("quiz")
    if (quizId) {
      const saved = loadedQuizzes.find((item) => item.id === quizId)
      if (saved) begin(saved)
    }
  }, [])

  useEffect(() => {
    if (!quiz || finished) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ""
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [quiz, finished])

  function begin(q: Quiz) {
    setQuiz(q)
    setCurrent(0)
    setAnswers({})
    setChecked(false)
    setFinished(false)
    setReview(false)
    setCombo(0)
    setError("")
  }

  async function generate() {
    setError("")
    setLoading(true)
    try {
      let source = notes.trim()
      if (documentId) {
        const text = await getDocText(documentId)
        if (!text) throw new Error("Couldn't find that document's text. Try uploading it again.")
        source = text
      }
      if (source.length < 100) throw new Error("Add more material first, at least a few sentences.")

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "quiz", course, notes: source, count }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || "Quiz generation failed. Please try again.")

      const name = course || documents.find((document) => document.id === documentId)?.name || "Practice quiz"
      const questions = cleanQuestions(data.questions, name)
      if (!questions.length) throw new Error("The model returned no usable questions. Please try again.")

      const newQuiz: Quiz = {
        id: crypto.randomUUID(),
        documentId: documentId || undefined,
        course: name,
        questions,
        createdAt: new Date().toISOString(),
      }
      setSavedQuizzes(saveQuiz(newQuiz))
      begin(newQuiz)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  function pick(index: number) {
    if (checked) return
    setAnswers((previous) => ({ ...previous, [current]: index }))
  }

  const score = useMemo(() => {
    if (!quiz) return 0
    return quiz.questions.filter((question, index) => answers[index] === question.answer).length
  }, [answers, quiz])

  const wrongTopics = useMemo(() => {
    if (!quiz) return []
    return [...new Set(quiz.questions.filter((question, index) => answers[index] !== question.answer).map((question) => question.topic))]
  }, [answers, quiz])

  const selected = quiz ? answers[current] : undefined
  const question = quiz?.questions[current]
  const answerIsCorrect = Boolean(question && selected === question.answer)

  function checkAnswer() {
    if (!question || selected === undefined || checked) return
    setChecked(true)
    if (selected === question.answer) {
      setCombo((value) => value + 1)
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(10)
    } else {
      setCombo(0)
    }
  }

  function finish() {
    if (!quiz) return
    const wrong = quiz.questions.filter((question, index) => answers[index] !== question.answer)
    try {
      saveQuizResult({
        id: crypto.randomUUID(),
        quizId: quiz.id,
        documentId: quiz.documentId,
        course: quiz.course,
        score: quiz.questions.length - wrong.length,
        total: quiz.questions.length,
        weakTopics: [...new Set(wrong.map((question) => question.topic))],
        createdAt: new Date().toISOString(),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your result.")
    }
    setFinished(true)
  }

  function continueQuestion() {
    if (!quiz) return
    if (current === quiz.questions.length - 1) {
      finish()
      return
    }
    setCurrent((value) => value + 1)
    setChecked(false)
  }

  function retryMissed() {
    if (!quiz) return
    const missed = quiz.questions.filter((question, index) => answers[index] !== question.answer)
    if (missed.length) begin({ ...quiz, id: crypto.randomUUID(), questions: missed })
  }

  // Back to the setup screen. Same-route router.push doesn't reset state, so reset it here.
  function exitToSetup() {
    setQuitOpen(false)
    setQuiz(null)
    setCurrent(0)
    setAnswers({})
    setChecked(false)
    setFinished(false)
    setReview(false)
    setCombo(0)
    setError("")
    if (window.location.search) router.replace("/quiz")
  }

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!quiz || finished || review || quitOpen) return
    if (/^[1-4]$/.test(event.key)) {
      event.preventDefault()
      pick(Number(event.key) - 1)
      return
    }
    if (event.key === "Enter") {
      event.preventDefault()
      if (checked) continueQuestion()
      else checkAnswer()
    }
  }, [quiz, finished, review, quitOpen, checked, selected, current])

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  // ---------- Setup ----------
  if (!quiz) {
    return (
      <AppShell title="Quiz generator" description="Practice with questions made for you.">
        <SectionHeading eyebrow="Active recall" title="Turn notes into confidence." description="Pick a saved PDF or paste notes, and find your gaps fast." />
        <div className="grid gap-6 lg:grid-cols-[1fr_0.7fr]">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm md:p-8">
            <label className="flex flex-col gap-2 text-sm font-bold">Study material
              <select value={documentId} onChange={(event) => setDocumentId(event.target.value)} className="rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100">
                <option value="">Paste notes instead</option>
                {documents.map((document) => <option key={document.id} value={document.id}>{document.name}</option>)}
              </select>
            </label>
            <label className="mt-5 flex flex-col gap-2 text-sm font-bold">Course name
              <input value={course} onChange={(event) => setCourse(event.target.value)} placeholder="e.g. Organic Chemistry" className="rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
            </label>
            {!documentId && (
              <label className="mt-5 flex flex-col gap-2 text-sm font-bold">Your notes
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} onInput={(event) => setNotes(event.currentTarget.value)} placeholder="Paste lecture notes or a study guide…" className="min-h-40 rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100" />
              </label>
            )}
            <label className="mt-5 flex flex-col gap-2 text-sm font-bold">Number of questions
              <select value={count} onChange={(event) => setCount(Number(event.target.value))} className="rounded-xl border border-border bg-surface px-4 py-3 font-normal outline-none focus:border-brand-500">
                {[5, 10, 15].map((number) => <option key={number} value={number}>{number}</option>)}
              </select>
            </label>
            {error && <div className="mt-5 flex items-start gap-3 rounded-xl border border-danger bg-danger-bg p-3 text-sm text-danger"><AlertCircle className="mt-0.5 size-4 shrink-0" /><span>{error}</span></div>}
            <Button onClick={generate} loading={loading} size="lg" className="mt-6 w-full">
              {loading ? <><Loader2 className="size-4 animate-spin" />Generating…</> : <><Sparkles className="size-4" />{error ? "Try again" : "Generate quiz"}</>}
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="font-extrabold">Saved quizzes</h2>
            <div className="mt-4 flex flex-col gap-2">
              {savedQuizzes.map((saved) => (
                <button key={saved.id} onClick={() => begin(saved)} className="flex items-center justify-between rounded-xl bg-surface-2 px-4 py-3 text-left text-sm hover:bg-brand-50">
                  <span className="font-bold text-text">{saved.course}</span>
                  <span className="text-xs text-text-3">{saved.questions.length} questions</span>
                </button>
              ))}
              {!savedQuizzes.length && <p className="text-sm text-text-3">Generated quizzes appear here so you can retake them.</p>}
            </div>
          </div>
        </div>
      </AppShell>
    )
  }

  // ---------- Review ----------
  if (review) {
    return (
      <AppShell title="Review answers" description={quiz.course}>
        <Button variant="ghost" onClick={() => setReview(false)} className="mb-5"><ArrowLeft className="size-4" />Back to results</Button>
        <div className="mx-auto max-w-3xl space-y-4">
          {quiz.questions.map((item, index) => (
            <div key={index} className="rounded-xl border border-border bg-surface p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand-text">Question {index + 1} · {item.topic}</p>
              <h2 className="mt-2 text-lg font-extrabold"><MathText text={item.question} /></h2>
              <p className="mt-4 text-sm text-text-2">Your answer: <strong className={answers[index] === item.answer ? "text-success" : "text-danger"}>{item.options[answers[index] ?? -1] ?? "No answer"}</strong></p>
              {answers[index] !== item.answer && <p className="mt-1 text-sm text-text-2">Correct answer: <strong className="text-success">{item.options[item.answer]}</strong></p>}
              {item.explanation && <p className="mt-3 rounded-lg bg-surface-2 p-3 text-sm leading-6 text-text-2">{item.explanation}</p>}
            </div>
          ))}
        </div>
      </AppShell>
    )
  }

  // ---------- Session complete ----------
  if (finished) {
    const percentage = Math.round((score / quiz.questions.length) * 100)
    const xp = score * 10
    return <SessionComplete
      course={quiz.course}
      score={score}
      total={quiz.questions.length}
      percentage={percentage}
      xp={xp}
      wrongTopics={wrongTopics}
      saveError={error}
      reduceMotion={Boolean(reduceMotion)}
      onReview={() => setReview(true)}
      onRetryMissed={retryMissed}
      onPracticeAgain={() => begin(quiz)}
      onNewQuiz={exitToSetup}
      onDashboard={() => router.push("/dashboard")}
    />
  }

  // ---------- Question ----------
  if (!question) return null
  const isLast = current === quiz.questions.length - 1
  const progressValue = ((current + (checked ? 1 : 0)) / quiz.questions.length) * 100
  const optionState = (index: number): AnswerOptionState => {
    if (!checked) return selected === index ? "selected" : "idle"
    if (index === question.answer) return "correct"
    if (selected === index) return "wrong"
    return "idle"
  }

  return (
    <main className="min-h-dvh bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button type="button" onClick={() => setQuitOpen(true)} className="grid size-11 shrink-0 place-items-center rounded-lg text-text-2 hover:bg-surface-2" aria-label="Close quiz">
            <X className="size-5" />
          </button>
          <ProgressBar value={progressValue} glow={combo >= 3} className="h-2 flex-1" label={`Question ${current + 1} of ${quiz.questions.length}`} />
          <span className="min-w-12 text-right text-sm font-extrabold text-text-2">{current + 1}/{quiz.questions.length}</span>
        </div>
        {combo >= 3 && (
          <div className="mx-auto mt-2 max-w-3xl text-center">
            <span className="inline-flex rounded-pill bg-accent-300 px-3 py-1 text-sm font-extrabold text-ink-900">🔥 {combo} in a row!</span>
          </div>
        )}
      </header>

      <div className="mx-auto max-w-3xl px-4 pb-32 pt-8 md:px-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-text">{question.topic}</p>
        <h1 className="mt-3 text-2xl font-extrabold leading-tight md:text-3xl"><MathText text={question.question} /></h1>
        <div className="mt-8 grid gap-3">
          {question.options.map((option, index) => (
            <AnswerOption
              key={index}
              state={optionState(index)}
              onClick={() => pick(index)}
              disabled={checked}
              shake={checked && selected === index && selected !== question.answer && !reduceMotion}
              pulse={checked && index === question.answer && !reduceMotion}
              aria-pressed={selected === index}
            >
              <span className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-extrabold text-text-2">{index + 1}</span>
                <MathText text={option} />
              </span>
            </AnswerOption>
          ))}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 p-4 backdrop-blur">
        <div className="mx-auto max-w-3xl">
          <Button size="lg" className="w-full" disabled={selected === undefined || checked} onClick={checkAnswer}>
            Check
          </Button>
        </div>
      </div>

      <FeedbackSheet
        open={checked}
        correct={answerIsCorrect}
        correctAnswer={question.options[question.answer]}
        shortExplanation={question.explanation}
        xp={10}
        onContinue={continueQuestion}
      />
      <QuitModal open={quitOpen} onCancel={() => setQuitOpen(false)} onQuit={exitToSetup} />
    </main>
  )
}

function SessionComplete({
  course,
  score,
  total,
  percentage,
  xp,
  wrongTopics,
  saveError,
  reduceMotion,
  onReview,
  onRetryMissed,
  onPracticeAgain,
  onNewQuiz,
  onDashboard,
}: {
  course: string
  score: number
  total: number
  percentage: number
  xp: number
  wrongTopics: string[]
  saveError: string
  reduceMotion: boolean
  onReview: () => void
  onRetryMissed: () => void
  onPracticeAgain: () => void
  onNewQuiz: () => void
  onDashboard: () => void
}) {
  const [displayScore, setDisplayScore] = useState(0)
  const [displayXp, setDisplayXp] = useState(0)

  useEffect(() => {
    if (reduceMotion) {
      setDisplayScore(score)
      setDisplayXp(xp)
      return
    }
    let frame = 0
    const duration = 800
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      setDisplayScore(Math.round(score * progress))
      setDisplayXp(Math.round(xp * progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [score, xp, reduceMotion])

  useEffect(() => {
    if (percentage < 70 || reduceMotion) return
    let cancelled = false
    void import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return
      confetti({ particleCount: 80, spread: 55, origin: { y: 0.65 }, colors: ["#FFD23F", "#F4511E", "#16A34A"], ticks: 90 })
      window.setTimeout(() => confetti.reset(), 1500)
    })
    return () => { cancelled = true }
  }, [percentage, reduceMotion])

  return (
    <main className="min-h-dvh bg-bg px-4 py-10 text-text">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-brand-text">{course}</p>
        <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">{percentage >= 50 ? "Session complete" : "Let's fix these"}</h1>
        <div className="mt-8 flex justify-center"><AccuracyRing percentage={percentage} /></div>
        <p className="mt-5 text-4xl font-extrabold">{displayScore}/{total}</p>
        <div className="mt-3"><XPChip amount={displayXp} /></div>
        {saveError
          ? <p role="alert" className="mt-4 flex items-start justify-center gap-2 text-sm font-semibold text-danger"><AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{saveError}</p>
          : <p className="mt-4 text-sm text-text-3">Saved to Progress</p>}

        {wrongTopics.length > 0 && (
          <div className="mt-8 rounded-xl border border-border bg-surface p-5 text-left">
            <h2 className="font-extrabold text-text">Topics to revise</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {wrongTopics.map((topic) => <li key={topic} className="rounded-pill bg-surface-2 px-3 py-1 text-sm font-bold text-text-2">{topic}</li>)}
            </ul>
            <Button className="mt-5 w-full" onClick={onRetryMissed}><RotateCcw className="size-4" aria-hidden="true" />Retry missed questions</Button>
          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={onReview}>Review answers</Button>
          <Button variant={wrongTopics.length ? "secondary" : "primary"} onClick={onPracticeAgain}>Practise again</Button>
          <Button variant="secondary" onClick={onNewQuiz}>New quiz</Button>
          <Button variant="ghost" onClick={onDashboard}>Back to dashboard</Button>
        </div>
      </div>
    </main>
  )
}
