import { useEffect } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

/** Soft glow that trails the cursor across the map surface for tactile feedback. */
export function CursorGlowTrail({ point }: { point: { x: number; y: number } | null }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const opacity = useMotionValue(0)
  const smoothX = useSpring(x, { stiffness: 120, damping: 20, mass: 0.4 })
  const smoothY = useSpring(y, { stiffness: 120, damping: 20, mass: 0.4 })
  const smoothOpacity = useSpring(opacity, { stiffness: 200, damping: 30 })

  useEffect(() => {
    if (point) {
      x.set(point.x)
      y.set(point.y)
      opacity.set(1)
    } else {
      opacity.set(0)
    }
  }, [point, x, y, opacity])

  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-[6] h-24 w-24 rounded-full"
      style={{
        x: smoothX,
        y: smoothY,
        opacity: smoothOpacity,
        translateX: '-50%',
        translateY: '-50%',
        background: 'radial-gradient(circle, rgba(45,212,255,0.22) 0%, rgba(45,212,255,0) 70%)',
      }}
      aria-hidden="true"
    />
  )
}
