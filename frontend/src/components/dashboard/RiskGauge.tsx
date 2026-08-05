import { motion } from 'framer-motion'
import { getRiskBand } from '@/lib/risk'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'

export function RiskGauge({ value }: { value: number }) {
  const band = getRiskBand(value)
  const radius = 68
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(1, value))

  return (
    <div className="relative flex items-center justify-center" style={{ width: 176, height: 176 }}>
      <svg width={176} height={176} viewBox="0 0 176 176">
        <circle cx={88} cy={88} r={radius} fill="none" stroke="rgba(226,232,240,0.08)" strokeWidth={12} />
        <motion.circle
          cx={88}
          cy={88}
          r={radius}
          fill="none"
          stroke={band.color}
          strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - clamped) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          transform="rotate(-90 88 88)"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="mono-data text-3xl font-semibold text-base-100">
          <AnimatedNumber value={clamped * 100} decimals={1} />
          <span className="text-lg text-base-300">%</span>
        </span>
        <span className="mt-1 text-xs uppercase tracking-wide text-base-400">Risk Probability</span>
      </div>
    </div>
  )
}
