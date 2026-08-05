export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/** A mild "pop" overshoot for scale-in reveals. */
export function backOut(t: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  const x = t - 1
  return 1 + c3 * Math.pow(x, 3) + c1 * Math.pow(x, 2)
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}
