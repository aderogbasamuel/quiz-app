"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Check, ChevronDown, X } from "lucide-react"
import { useEffect, useState } from "react"

import { motionTokens } from "@/lib/motion"
import { XPChip } from "@/components/ui/xp-chip"
import { MathText } from "@/components/ui/math-text"
import { cn } from "@/lib/utils"

export function FeedbackSheet({
  open,
  correct,
  correctAnswer,
  shortExplanation,
  fullExplanation,
  xp,
  onContinue,
}: {
  open: boolean
  correct: boolean
  /** Text of the right option, shown when the student got it wrong. */
  correctAnswer?: string
  shortExplanation: string
  /** Longer step-by-step solution. "Why?" only appears when this adds something. */
  fullExplanation?: string
  xp: number
  onContinue: () => void
}) {
  const [why, setWhy] = useState(false)
  const reduceMotion = useReducedMotion()
  const hasMore = Boolean(fullExplanation && fullExplanation.trim() !== shortExplanation.trim())

  // Each question starts with the full solution collapsed.
  useEffect(() => {
    if (!open) setWhy(false)
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          role="dialog"
          aria-label={correct ? "Correct answer feedback" : "Wrong answer feedback"}
          initial={reduceMotion ? { opacity: 0 } : { y: "100%", opacity: 0.8 }}
          animate={reduceMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { y: "100%", opacity: 0 }}
          transition={reduceMotion ? { duration: motionTokens.dur.fast } : motionTokens.spring.gentle}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 max-h-[55vh] overflow-y-auto border-t p-5 shadow-[0_-12px_40px_rgb(0_0_0/0.12)]",
            correct ? "border-success bg-success-bg" : "border-danger bg-danger-bg",
          )}
        >
          <div className="mx-auto max-w-3xl" aria-live="polite">
            <div className="flex items-center justify-between gap-4">
              <div className={cn("flex items-center gap-3 text-xl font-extrabold", correct ? "text-success" : "text-danger")}>
                {correct ? <Check className="size-7" aria-hidden="true" /> : <X className="size-7" aria-hidden="true" />}
                {correct ? "Nice!" : "Not quite"}
              </div>
              {correct && <XPChip amount={xp} />}
            </div>
            {!correct && correctAnswer && (
              <p className="mt-3 text-sm font-semibold text-text">
                Correct answer: <strong className="text-success"><MathText text={correctAnswer} /></strong>
              </p>
            )}
            <p className="mt-3 text-sm leading-6 text-text">
              {shortExplanation ? <MathText text={shortExplanation} /> : "Review the explanation before continuing."}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setWhy((value) => !value)}
                aria-expanded={why}
                className={cn("mt-3 flex min-h-11 items-center gap-1 text-sm font-extrabold", correct ? "text-success" : "text-danger")}
              >
                Why? <ChevronDown className={cn("size-4 transition-transform", why && "rotate-180")} aria-hidden="true" />
              </button>
            )}
            {hasMore && why && <p className="mt-3 text-sm leading-6 text-text-2"><MathText text={fullExplanation ?? ""} /></p>}
            <button type="button" onClick={onContinue} className="mt-5 h-12 w-full rounded-lg bg-ink-900 text-lg font-extrabold text-white dark:bg-text dark:text-bg md:w-auto md:min-w-40">
              Continue
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
