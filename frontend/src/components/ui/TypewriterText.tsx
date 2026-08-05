import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

/** Reveals text progressively to fake a "live" streaming feel over an already-complete API response. */
export function TypewriterText({
  text,
  speedMsPerChar = 12,
  className,
  onDone,
}: {
  text: string
  speedMsPerChar?: number
  className?: string
  onDone?: () => void
}) {
  const reducedMotion = usePrefersReducedMotion()
  const [shown, setShown] = useState(reducedMotion ? text.length : 0)

  useEffect(() => {
    if (reducedMotion) {
      setShown(text.length)
      onDone?.()
      return
    }
    setShown(0)
    let raf: number
    const start = performance.now()
    const step = (now: number) => {
      const elapsed = now - start
      const chars = Math.min(text.length, Math.floor(elapsed / speedMsPerChar))
      setShown(chars)
      if (chars < text.length) {
        raf = requestAnimationFrame(step)
      } else {
        onDone?.()
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, reducedMotion])

  return <span className={className}>{text.slice(0, shown)}</span>
}
