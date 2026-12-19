"use client"

import { Flame } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { motionTokens } from "@/lib/motion"

export function StreakFlame({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.span
      animate={reduceMotion ? undefined : { scale: [1, 1.12, 1] }}
      transition={{ ...motionTokens.spring.bouncy, repeat: count > 0 ? 0 : 0 }}
      className={cn(
        "inline-flex items-center gap-2 rounded-pill bg-gradient-to-r from-accent-400 to-brand-500 px-3 py-1.5 font-extrabold text-ink-900",
        className,
      )}
      aria-label={`${count} day streak`}
    >
      <Flame className="size-4 fill-accent-500 text-accent-500" aria-hidden="true" />
      {count}
    </motion.span>
  )
}
