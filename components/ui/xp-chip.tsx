"use client"

import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { motionTokens } from "@/lib/motion"

export function XPChip({
  amount,
  className,
}: {
  amount: number
  className?: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.span
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.9 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={motionTokens.spring.bouncy}
      className={cn(
        "inline-flex items-center rounded-pill bg-accent-400 px-3 py-1 text-xs font-extrabold text-ink-900",
        className,
      )}
    >
      +{amount} XP
    </motion.span>
  )
}
