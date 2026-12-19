export const motionTokens = {
  dur: { instant: 0.08, fast: 0.15, base: 0.25, slow: 0.4, celebrate: 1.2 },
  ease: {
    out: [0.16, 1, 0.3, 1],
    inOut: [0.65, 0, 0.35, 1],
  },
  spring: {
    snappy: { type: "spring", stiffness: 500, damping: 30 },
    bouncy: { type: "spring", stiffness: 400, damping: 15 },
    gentle: { type: "spring", stiffness: 200, damping: 25 },
  },
} as const
