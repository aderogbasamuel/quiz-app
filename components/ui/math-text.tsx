"use client"

import katex from "katex"
import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function MathText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g)

  return (
    <span className={cn("math-text", className)}>
      {parts.map((part, index) => {
        if (part.startsWith("$$") && part.endsWith("$$")) {
          return <span key={index} dangerouslySetInnerHTML={{ __html: katex.renderToString(part.slice(2, -2), { displayMode: true, throwOnError: false }) }} />
        }
        if (part.startsWith("$") && part.endsWith("$")) {
          return <span key={index} dangerouslySetInnerHTML={{ __html: katex.renderToString(part.slice(1, -1), { throwOnError: false }) }} />
        }
        return <span key={index}>{part as ReactNode}</span>
      })}
    </span>
  )
}
