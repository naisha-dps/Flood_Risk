import { motion } from 'framer-motion'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'

/** Small semi-circle speedometer for a 0-1 value, e.g. priority intensity or shortfall severity. */
export function MiniGauge({
  value,
  label,
  displayValue,
  color = '#2dd4ff',
}: {
  value: number
  label: string
  displayValue: number
  color?: string
}) {
  const clamped = Math.max(0, Math.min(1, value))
  const radius = 30
  const circumference = Math.PI * radius // semi-circle arc length

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={76} height={44} viewBox="0 0 76 44">
        <path d="M 6 40 A 32 32 0 0 1 70 40" fill="none" stroke="rgba(226,232,240,0.1)" strokeWidth={6} strokeLinecap="round" />
        <motion.path
          d="M 6 40 A 32 32 0 0 1 70 40"
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - clamped) }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>
      <span className="mono-data -mt-2 text-xs font-semibold text-base-100">
        <AnimatedNumber value={displayValue} decimals={displayValue % 1 !== 0 ? 1 : 0} />
      </span>
      <span className="text-[10px] uppercase tracking-wide text-base-500">{label}</span>
    </div>
  )
}
