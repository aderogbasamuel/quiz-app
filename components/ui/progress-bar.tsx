"use client"

import { motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { motionTokens } from "@/lib/motion"

export function ProgressBar({
  value,
  className,
  label = "Progress",
  glow = false,
}: {
  value: number
  className?: string
  label?: string
  glow?: boolean
}) {
  const clamped = Math.min(100, Math.max(0, value))
  const previous = useRef(clamped)
  const [increased, setIncreased] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (clamped > previous.current) {
      setIncreased(true)
      const timeout = window.setTimeout(() => setIncreased(false), motionTokens.dur.slow * 1000)
      previous.current = clamped
      return () => window.clearTimeout(timeout)
    }
    previous.current = clamped
  }, [clamped])

  return (
    <div
      className={cn(
        "relative h-2 overflow-hidden rounded-pill bg-surface-2",
        glow && "shadow-[0_0_12px_var(--accent-400)]",
        className,
      )}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <motion.div
        className="absolute inset-y-0 left-0 overflow-hidden rounded-pill bg-brand-500"
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={reduceMotion ? { duration: 0 } : motionTokens.spring.snappy}
      >
        {increased && !reduceMotion && (
          <motion.div
            className="absolute inset-y-0 w-1/3 bg-white/40"
            initial={{ left: "-35%" }}
            animate={{ left: "110%" }}
            transition={{ duration: motionTokens.dur.slow, ease: motionTokens.ease.out }}
          />
        )}
      </motion.div>
    </div>
  )
}
