"use client"

import { motion, useReducedMotion } from "motion/react"

import { motionTokens } from "@/lib/motion"

export function AccuracyRing({ percentage }: { percentage: number }) {
  const reduceMotion = useReducedMotion()
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - percentage / 100)

  return (
    <div className="relative grid size-36 place-items-center">
      <svg className="size-36 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
        <motion.circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="var(--brand-500)"
          strokeWidth="10"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={reduceMotion ? { duration: 0 } : { ...motionTokens.spring.gentle, duration: motionTokens.dur.slow }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      <span className="absolute text-2xl font-extrabold text-text">{percentage}%</span>
    </div>
  )
}
