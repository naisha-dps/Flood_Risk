import { motion } from 'framer-motion'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'

export function DeploymentBar({
  label,
  allocated,
  unmet,
}: {
  label: string
  allocated: number
  unmet: number
}) {
  const total = Math.max(1, allocated + unmet)
  const allocatedPct = (allocated / total) * 100
  const unmetPct = (unmet / total) * 100

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-base-400">{label}</span>
        <span className="mono-data text-base-200">
          <AnimatedNumber value={allocated} /> allocated
          {unmet > 0 && (
            <span className="text-[#ef4444]">
              {' '}
              · <AnimatedNumber value={unmet} /> short
            </span>
          )}
        </span>
      </div>
      <div className="relative flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-base-700/60">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${allocatedPct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-[#22c55e]"
        />
        {unmet > 0 && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${unmetPct}%` }}
            transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
            className="relative h-full overflow-hidden rounded-full bg-[#ef4444]/70"
            title={`${unmet} unmet -- demand beyond available inventory`}
          >
            {/* Hatched overflow texture: this segment represents demand past what was actually allocated */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,255,255,0.35) 0, rgba(255,255,255,0.35) 2px, transparent 2px, transparent 6px)',
              }}
            />
          </motion.div>
        )}
        {unmet > 0 && (
          <div
            className="pointer-events-none absolute inset-y-0 border-l border-dashed border-base-100/50"
            style={{ left: `${allocatedPct}%` }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  )
}
