import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

interface Streak {
  x: number
  y: number
  length: number
  speed: number
  opacity: number
}

/**
 * Light rain-streak overlay whose density/speed is driven by real data --
 * the active district's JJAS rainfall input when a panel is open, otherwise the
 * average risk across all districts. Not decorative for its own sake: it's a
 * direct visualization of the rainfall value currently being fed to the model.
 */
export function RainOverlay({ intensity }: { intensity: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streaksRef = useRef<Streak[]>([])
  const reducedMotion = usePrefersReducedMotion()
  const intensityRef = useRef(intensity)
  intensityRef.current = Math.max(0, Math.min(1, intensity))

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame: number
    let width = 0
    let height = 0

    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      width = parent.clientWidth
      height = parent.clientHeight
      canvas.width = width
      canvas.height = height
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)

    const spawnStreak = (): Streak => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: 10 + Math.random() * 16,
      speed: 4 + Math.random() * 5,
      opacity: 0.15 + Math.random() * 0.25,
    })

    const tick = () => {
      const targetCount = Math.round(intensityRef.current * 140)
      const streaks = streaksRef.current
      while (streaks.length < targetCount) streaks.push(spawnStreak())
      if (streaks.length > targetCount) streaks.length = targetCount

      ctx.clearRect(0, 0, width, height)
      if (targetCount > 0) {
        ctx.strokeStyle = 'rgba(150, 200, 255, 0.5)'
        ctx.lineWidth = 1
        for (const s of streaks) {
          ctx.globalAlpha = s.opacity
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(s.x - 1.5, s.y + s.length)
          ctx.stroke()
          s.y += s.speed
          s.x -= 0.4
          if (s.y > height) {
            s.y = -s.length
            s.x = Math.random() * width
          }
        }
        ctx.globalAlpha = 1
      }

      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
    }
  }, [reducedMotion])

  if (reducedMotion || intensity <= 0.02) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[5]"
      aria-hidden="true"
    />
  )
}
