import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radio, SkipForward } from 'lucide-react'
import { GlobeScene } from '@/components/globe/GlobeScene'
import { TerrainScene } from '@/components/globe/TerrainScene'
import { MountainSilhouette } from '@/components/globe/MountainSilhouette'
import { LiveRiskBadge } from '@/components/globe/LiveRiskBadge'
import { RainOverlay } from '@/components/dashboard/RainOverlay'
import { TypewriterText } from '@/components/ui/TypewriterText'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

type Phase = 'globe' | 'terrain' | 'transitioning'

const ESTABLISHING_SHOT_MS = 1700

/**
 * Standalone, reusable hero. A brief globe establishing shot cross-dissolves
 * into a stylized Kerala terrain + rising water scene -- the real focal
 * visual -- then fades into `onComplete`. Safe to mount on its own for a
 * repeat demo -- it owns all of its own state.
 */
export function GlobeIntro({ onComplete }: { onComplete: () => void }) {
  const reducedMotion = usePrefersReducedMotion()
  const [phase, setPhase] = useState<Phase>('globe')

  useEffect(() => {
    if (reducedMotion) onComplete()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion])

  if (reducedMotion) return null

  const beginTransition = () => setPhase('transitioning')
  const enterTerrain = () => setPhase('terrain')

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0a0e17]">
      <AnimatePresence>
        {phase === 'globe' && (
          <motion.div key="globe" className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <GlobeScene playing durationMs={ESTABLISHING_SHOT_MS} onSequenceComplete={enterTerrain} />
          </motion.div>
        )}
        {phase === 'terrain' && (
          <motion.div
            key="terrain"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            <TerrainScene reducedMotion={false} />
            <MountainSilhouette reducedMotion={false} />
            <RainOverlay intensity={0.06} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute left-6 top-6 flex items-center gap-2 sm:left-10 sm:top-10">
        <Radio className="text-accent-500" size={22} aria-hidden="true" />
        <span className="font-display text-sm font-semibold tracking-wide text-base-100 sm:text-base">
          Disaster Response Intelligence Platform
        </span>
      </div>

      <button
        onClick={beginTransition}
        className="absolute right-6 top-6 flex min-h-[44px] items-center gap-1.5 rounded-md border border-base-500/40 bg-base-900/60 px-4 text-sm text-base-300 backdrop-blur-sm transition-colors hover:bg-base-800/80 hover:text-base-100 sm:right-10 sm:top-10"
      >
        <SkipForward size={15} aria-hidden="true" />
        Skip
      </button>

      <AnimatePresence>
        {phase === 'terrain' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-x-0 bottom-16 flex flex-col items-center gap-4 px-4 text-center"
          >
            <h1 className="font-display text-2xl font-semibold text-base-100 sm:text-3xl">
              Kerala Flood Risk Command Center
            </h1>
            <p className="mono-data max-w-md text-sm text-base-300">
              <TypewriterText text="Predicting risk before the water rises." speedMsPerChar={28} />
            </p>

            <LiveRiskBadge />

            <button
              onClick={beginTransition}
              className="mt-1 min-h-[52px] rounded-lg bg-accent-500 px-8 font-display text-base font-semibold text-base-950 shadow-[0_0_40px_rgba(45,212,255,0.35)] transition-transform hover:scale-[1.03]"
            >
              Enter Command Center
            </button>
            <p className="text-[11px] text-base-500">Tap the water to send out a ripple</p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'transitioning' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            onAnimationComplete={onComplete}
            className="absolute inset-0 bg-base-900"
          />
        )}
      </AnimatePresence>

      {phase === 'terrain' && (
        <p className="pointer-events-none absolute bottom-3 right-4 text-[10px] text-base-600">
          Earth textures © Solar System Scope, CC BY 4.0
        </p>
      )}
    </div>
  )
}
