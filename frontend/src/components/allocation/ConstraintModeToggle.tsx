import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Info } from 'lucide-react'

const MODES = [
  { value: 'standard', label: 'Standard' },
  { value: 'strict', label: 'Strict' },
] as const

export function ConstraintModeToggle({
  value,
  onChange,
}: {
  value: string
  onChange: (mode: string) => void
}) {
  const [showTooltip, setShowTooltip] = useState(false)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1 text-xs text-base-400">
        Constraint mode
        <button
          type="button"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onFocus={() => setShowTooltip(true)}
          onBlur={() => setShowTooltip(false)}
          aria-label="What does constraint mode change?"
          className="relative flex h-4 w-4 items-center justify-center rounded-full text-base-500 hover:text-base-300"
        >
          <Info size={13} aria-hidden="true" />
          <AnimatePresence>
            {showTooltip && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.15 }}
                className="glass-panel absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-md p-2.5 text-left text-[11px] font-normal normal-case text-base-300"
              >
                Sent to the allocation engine as a policy label on every request. Both modes currently run the same
                allocation logic server-side -- shown honestly rather than implying a difference that isn't there yet.
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>
      <div className="relative flex w-fit items-center gap-1 rounded-md bg-base-800/60 p-1">
        {MODES.map((mode) => (
          <button
            key={mode.value}
            type="button"
            onClick={() => onChange(mode.value)}
            className="relative min-h-[36px] rounded px-3 text-xs font-medium"
          >
            {value === mode.value && (
              <motion.span
                layoutId="constraint-mode-pill"
                className="absolute inset-0 rounded bg-accent-500/20"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className={`relative z-10 ${value === mode.value ? 'text-accent-500' : 'text-base-400'}`}>
              {mode.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
