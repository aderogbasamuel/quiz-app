"use client"

import { Check, X } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import type { MouseEventHandler, ReactNode } from "react"

import { cn } from "@/lib/utils"
import { motionTokens } from "@/lib/motion"

export type AnswerOptionState = "idle" | "selected" | "correct" | "wrong"

export function AnswerOption({
  state = "idle",
  children,
  className,
  disabled,
  onClick,
  shake = false,
  pulse = false,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: {
  state?: AnswerOptionState
  children: ReactNode
  className?: string
  disabled?: boolean
  onClick?: MouseEventHandler<HTMLButtonElement>
  shake?: boolean
  pulse?: boolean
  "aria-label"?: string
  "aria-pressed"?: boolean
}) {
  const reduceMotion = useReducedMotion()
  const stateClasses = {
    idle: "border-border bg-surface text-text hover:border-brand-300 hover:bg-brand-50",
    selected: "border-brand-500 bg-brand-50 text-brand-900",
    correct: "border-success bg-success-bg text-text",
    wrong: "border-danger bg-danger-bg text-text",
  }[state]

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      animate={
        reduceMotion
          ? undefined
          : shake
            ? { x: [0, -6, 6, -6, 6, 0] }
            : pulse
              ? { scale: [1, 1.02, 1] }
              : undefined
      }
      transition={motionTokens.spring.snappy}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      className={cn(
        "flex min-h-14 w-full items-center gap-3 rounded-lg border px-4 py-3 text-left font-semibold transition-colors",
        "disabled:cursor-default",
        stateClasses,
        className,
      )}
    >
      <span className="flex-1">{children}</span>
      {state === "correct" && (
        <span className="flex items-center gap-1 text-sm font-extrabold text-success">
          <Check className="size-5" aria-hidden="true" />
          Correct
        </span>
      )}
      {state === "wrong" && (
        <span className="flex items-center gap-1 text-sm font-extrabold text-danger">
          <X className="size-5" aria-hidden="true" />
          Wrong
        </span>
      )}
    </motion.button>
  )
}
