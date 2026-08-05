export type RiskLevel = 'severe' | 'high' | 'moderate' | 'low'

export interface RiskBand {
  level: RiskLevel
  label: string
  color: string // hex, matches --color-risk-* tokens in index.css
  textClass: string
  bgClass: string
  borderClass: string
}

const BANDS: Record<RiskLevel, RiskBand> = {
  severe: {
    level: 'severe',
    label: 'Severe',
    color: '#ef4444',
    textClass: 'text-[#ef4444]',
    bgClass: 'bg-[#ef4444]/15',
    borderClass: 'border-[#ef4444]/40',
  },
  high: {
    level: 'high',
    label: 'High',
    color: '#f97316',
    textClass: 'text-[#f97316]',
    bgClass: 'bg-[#f97316]/15',
    borderClass: 'border-[#f97316]/40',
  },
  moderate: {
    level: 'moderate',
    label: 'Moderate',
    color: '#eab308',
    textClass: 'text-[#eab308]',
    bgClass: 'bg-[#eab308]/15',
    borderClass: 'border-[#eab308]/40',
  },
  low: {
    level: 'low',
    label: 'Low',
    color: '#22c55e',
    textClass: 'text-[#22c55e]',
    bgClass: 'bg-[#22c55e]/15',
    borderClass: 'border-[#22c55e]/40',
  },
}

/** Bands a continuous 0-1 risk score into the red -> amber -> green scale. */
export function getRiskBand(score: number): RiskBand {
  if (score >= 0.7) return BANDS.severe
  if (score >= 0.5) return BANDS.high
  if (score >= 0.25) return BANDS.moderate
  return BANDS.low
}

/** Linear color interpolation across the risk scale for continuous map fills (not banded steps). */
export function riskScoreToColor(score: number): string {
  const clamped = Math.max(0, Math.min(1, score))
  const stops: [number, [number, number, number]][] = [
    [0, [34, 197, 94]], // green
    [0.5, [234, 179, 8]], // amber
    [1, [239, 68, 68]], // red
  ]
  let lower = stops[0]
  let upper = stops[stops.length - 1]
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped >= stops[i][0] && clamped <= stops[i + 1][0]) {
      lower = stops[i]
      upper = stops[i + 1]
      break
    }
  }
  const range = upper[0] - lower[0] || 1
  const t = (clamped - lower[0]) / range
  const rgb = lower[1].map((c, i) => Math.round(c + (upper[1][i] - c) * t))
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
}
