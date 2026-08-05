import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

const MAX_ICONS = 24

/** Tangible "count" feel: each icon represents a rounded share of the total so
 * the grid stays readable even when the underlying numbers are in the thousands. */
export function IconGrid({
  icon: Icon,
  allocated,
  unmet,
  label,
}: {
  icon: LucideIcon
  allocated: number
  unmet: number
  label: string
}) {
  const total = allocated + unmet
  const perIcon = Math.max(1, Math.ceil(total / MAX_ICONS))
  const allocatedIcons = Math.round(allocated / perIcon)
  const unmetIcons = Math.round(unmet / perIcon)

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="text-base-400">{label}</span>
        {perIcon > 1 && <span className="mono-data text-[10px] text-base-500">1 icon ≈ {perIcon}</span>}
      </div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: allocatedIcons }).map((_, i) => (
          <motion.span
            key={`a-${i}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, delay: i * 0.02 }}
            className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#22c55e]/20 text-[#22c55e]"
          >
            <Icon size={12} aria-hidden="true" />
          </motion.span>
        ))}
        {Array.from({ length: unmetIcons }).map((_, i) => (
          <motion.span
            key={`u-${i}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, delay: (allocatedIcons + i) * 0.02 }}
            className="flex h-5 w-5 items-center justify-center rounded-sm bg-[#ef4444]/20 text-[#ef4444]"
            title="Unmet demand"
          >
            <Icon size={12} aria-hidden="true" />
          </motion.span>
        ))}
      </div>
    </div>
  )
}
