import { motion } from 'framer-motion'

/** Draws itself in (stroke animation) between two pipeline nodes, then sends a
 * small dot traveling along it to visualize the handoff between agents. */
export function AgentConnector({ index }: { index: number }) {
  const lineDelay = index * 0.45 + 0.3
  const dotDelay = lineDelay + 0.15

  return (
    <>
      <svg width={56} height={24} className="hidden shrink-0 md:block" aria-hidden="true">
        <motion.line
          x1={4}
          y1={12}
          x2={52}
          y2={12}
          stroke="#2dd4ff"
          strokeWidth={2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: lineDelay, ease: 'easeInOut' }}
        />
        <motion.circle
          cy={12}
          r={3.5}
          fill="#2dd4ff"
          initial={{ cx: 4, opacity: 0 }}
          animate={{ cx: 52, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.5, delay: dotDelay, ease: 'easeInOut' }}
        />
      </svg>

      <svg width={24} height={32} className="block md:hidden" aria-hidden="true">
        <motion.line
          x1={12}
          y1={2}
          x2={12}
          y2={30}
          stroke="#2dd4ff"
          strokeWidth={2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.4, delay: lineDelay, ease: 'easeInOut' }}
        />
        <motion.circle
          cx={12}
          r={3.5}
          fill="#2dd4ff"
          initial={{ cy: 2, opacity: 0 }}
          animate={{ cy: 30, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.5, delay: dotDelay, ease: 'easeInOut' }}
        />
      </svg>
    </>
  )
}
