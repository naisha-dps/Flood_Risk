import { useEffect } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

/** Distant Western-Ghats-style silhouette that drifts a few px on mouse move for
 * a cheap parallax depth cue behind the terrain canvas. */
export function MountainSilhouette({ reducedMotion }: { reducedMotion: boolean }) {
  const mouseX = useMotionValue(0)
  const smoothX = useSpring(mouseX, { stiffness: 40, damping: 20 })
  const translateX = useTransform(smoothX, [-1, 1], [-14, 14])

  useEffect(() => {
    if (reducedMotion) return
    const onMove = (e: MouseEvent) => {
      mouseX.set((e.clientX / window.innerWidth) * 2 - 1)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [reducedMotion, mouseX])

  return (
    <motion.svg
      style={{ x: reducedMotion ? 0 : translateX }}
      className="pointer-events-none absolute inset-x-0 bottom-[28%] h-[26%] w-full opacity-60"
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0,220 L0,140 L120,90 L240,150 L360,60 L520,130 L640,40 L780,120 L900,70 L1040,150 L1180,80 L1320,140 L1440,100 L1440,220 Z"
        fill="#0a1220"
      />
    </motion.svg>
  )
}
