import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Radio } from 'lucide-react'
import { useZones } from '@/hooks/useZones'
import { getRiskBand } from '@/lib/risk'

/** Proves this is a live system before the user even enters -- pulls the real
 * current highest-risk district straight from GET /api/v1/zones/. */
export function LiveRiskBadge() {
  const { data, isLoading, isError } = useZones()

  const highest = useMemo(() => {
    if (!data || data.features.length === 0) return null
    return data.features.reduce((a, b) => (b.properties.current_risk > a.properties.current_risk ? b : a))
  }, [data])

  if (isLoading || isError || !highest) return null

  const band = getRiskBand(highest.properties.current_risk)
  const pct = Math.round(highest.properties.current_risk * 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.9 }}
      className="glass-panel inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ef4444] opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ef4444]" />
      </span>
      <Radio size={13} className="text-base-400" aria-hidden="true" />
      <span className="text-base-300">
        Highest risk right now: <span className="font-medium text-base-100">{highest.properties.zone_id}</span>{' '}
        <span className={`mono-data font-semibold ${band.textClass}`}>{pct}%</span>
      </span>
    </motion.div>
  )
}
