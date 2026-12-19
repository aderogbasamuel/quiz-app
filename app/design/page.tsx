import { notFound } from "next/navigation"

import { AnswerOption } from "@/components/ui/answer-option"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ProgressBar } from "@/components/ui/progress-bar"
import { StreakFlame } from "@/components/ui/streak-flame"
import { ThemeToggle } from "@/components/theme-toggle"
import { XPChip } from "@/components/ui/xp-chip"
import { AccuracyRing } from "@/components/ui/accuracy-ring"
import { MathText } from "@/components/ui/math-text"

export default function DesignShowcase() {
  if (process.env.NODE_ENV !== "development") notFound()

  return (
    <main className="min-h-screen bg-bg p-6 text-text md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Foundation</p>
            <h1 className="mt-2 text-4xl font-extrabold">Design showcase</h1>
          </div>
          <ThemeToggle />
        </div>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Buttons</h2>
          <div className="mt-4 flex flex-wrap gap-4">
            <Button size="sm">Primary small</Button>
            <Button variant="secondary" size="md">Secondary</Button>
            <Button variant="ghost" size="lg">Ghost</Button>
            <Button variant="danger" size="md">Danger</Button>
            <Button loading size="md">Loading</Button>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Card</h2>
          <Card className="mt-4 max-w-xl">
            <p className="font-extrabold">A foundation card</p>
            <p className="mt-2 text-sm text-text-2">Surface, border, radius, and shadow tokens.</p>
          </Card>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Progress</h2>
          <div className="mt-4 max-w-xl space-y-4">
            <ProgressBar value={25} />
            <ProgressBar value={75} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Answer options</h2>
          <div className="mt-4 max-w-xl space-y-3">
            <AnswerOption state="idle">Idle answer</AnswerOption>
            <AnswerOption state="selected">Selected answer</AnswerOption>
            <AnswerOption state="correct">Correct answer</AnswerOption>
            <AnswerOption state="wrong">Wrong answer</AnswerOption>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Rewards</h2>
          <div className="mt-4 flex items-center gap-3">
            <XPChip amount={25} />
            <StreakFlame count={7} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Session and maths</h2>
          <div className="mt-4 flex flex-wrap items-center gap-8">
            <AccuracyRing percentage={80} />
            <div className="max-w-md rounded-lg border border-border bg-surface p-4">
              <MathText text="Solve $x^2 + 2x + 1 = 0$." />
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
