import { useMemo } from 'react'
import { AlertTriangle, Users, MapPinned, Gauge } from 'lucide-react'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import type { ZonesResponse } from '@/types/api'

function StatCard({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="interactive-card glass-panel flex min-w-[160px] flex-1 items-center gap-3 rounded-lg px-4 py-3">
      <Icon size={20} className="shrink-0 text-accent-500" aria-hidden={true} />
      <div className="min-w-0">
        <div className="truncate text-[11px] uppercase tracking-wide text-base-400">{label}</div>
        <div className="mono-data truncate text-lg font-semibold text-base-100">{children}</div>
      </div>
    </div>
  )
}

export function SummaryStrip({ zones }: { zones: ZonesResponse }) {
  const stats = useMemo(() => {
    const features = zones.features
    if (features.length === 0) return null

    const highest = features.reduce((a, b) => (b.properties.current_risk > a.properties.current_risk ? b : a))
    const severePop = features
      .filter((f) => f.properties.current_risk >= 0.7)
      .reduce((sum, f) => sum + f.properties.population, 0)
    const severeCount = features.filter((f) => f.properties.current_risk >= 0.7).length
    const avgRisk = features.reduce((sum, f) => sum + f.properties.current_risk, 0) / features.length

    return { highest, severePop, severeCount, avgRisk, total: features.length }
  }, [zones])

  if (!stats) return null

  return (
    <div className="flex flex-wrap gap-3 p-4">
      <StatCard icon={AlertTriangle} label="Highest risk district">
        {stats.highest.properties.zone_id}
      </StatCard>
      <StatCard icon={Users} label="Population in Severe zones">
        <AnimatedNumber value={stats.severePop} />
      </StatCard>
      <StatCard icon={MapPinned} label="Districts at Severe risk">
        {stats.severeCount} / {stats.total}
      </StatCard>
      <StatCard icon={Gauge} label="Average risk score">
        <AnimatedNumber value={stats.avgRisk * 100} decimals={1} />%
      </StatCard>
    </div>
  )
}
