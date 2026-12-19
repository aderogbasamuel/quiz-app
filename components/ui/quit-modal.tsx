"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { motionTokens } from "@/lib/motion"
import { Button } from "@/components/ui/button"

export function QuitModal({ open, onCancel, onQuit }: { open: boolean; onCancel: () => void; onQuit: () => void }) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-ink-900/70 p-5"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => event.target === event.currentTarget && onCancel()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quit-title"
            initial={reduceMotion ? { opacity: 0 } : { scale: 0.95, y: 8 }}
            animate={reduceMotion ? { opacity: 1 } : { scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { scale: 0.95, y: 8 }}
            transition={motionTokens.spring.snappy}
            className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-xl"
          >
            <h2 id="quit-title" className="text-xl font-extrabold text-text">Quit quiz?</h2>
            <p className="mt-2 text-sm leading-6 text-text-2">Your progress will be lost.</p>
            <div className="mt-6 flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={onCancel}>Keep practising</Button>
              <Button variant="danger" className="flex-1" onClick={onQuit}>Quit</Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
