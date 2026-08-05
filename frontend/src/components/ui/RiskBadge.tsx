import { AlertTriangle, AlertCircle, CheckCircle2 } from 'lucide-react'
import { getRiskBand } from '@/lib/risk'

const ICONS = {
  severe: AlertTriangle,
  high: AlertTriangle,
  moderate: AlertCircle,
  low: CheckCircle2,
} as const

export function RiskBadge({
  score,
  size = 'md',
}: {
  score: number
  size?: 'sm' | 'md' | 'lg'
}) {
  const band = getRiskBand(score)
  const Icon = ICONS[band.level]

  const sizeClasses = {
    sm: 'text-xs px-2 py-1 gap-1',
    md: 'text-sm px-2.5 py-1.5 gap-1.5',
    lg: 'text-base px-3 py-2 gap-2',
  }[size]

  const iconSize = { sm: 14, md: 16, lg: 18 }[size]

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${band.bgClass} ${band.borderClass} ${band.textClass} ${sizeClasses}`}
    >
      <Icon size={iconSize} aria-hidden="true" strokeWidth={2.25} />
      <span>{band.label}</span>
    </span>
  )
}
