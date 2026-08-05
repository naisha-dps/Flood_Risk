import { CloudRain, GitCompareArrows, Gauge } from 'lucide-react'
import type { ColorMode } from '@/components/dashboard/RiskMap'

export function MapControls({
  colorMode,
  onColorModeChange,
  compareMode,
  onToggleCompare,
}: {
  colorMode: ColorMode
  onColorModeChange: (mode: ColorMode) => void
  compareMode: boolean
  onToggleCompare: () => void
}) {
  return (
    <div className="glass-panel absolute left-4 top-56 z-10 flex flex-col gap-2 rounded-lg p-2 sm:top-28">
      {/* top offset clears SummaryStrip, which wraps to 2 rows below ~640px width */}
      <div className="flex items-center gap-1 rounded-md bg-base-800/60 p-1">
        <button
          onClick={() => onColorModeChange('current_risk')}
          className={`flex min-h-[36px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors ${
            colorMode === 'current_risk' ? 'bg-accent-500/20 text-accent-500' : 'text-base-400 hover:text-base-200'
          }`}
        >
          <Gauge size={13} aria-hidden="true" />
          Risk
        </button>
        <button
          onClick={() => onColorModeChange('rainfall_index')}
          className={`flex min-h-[36px] items-center gap-1.5 rounded px-2.5 text-xs font-medium transition-colors ${
            colorMode === 'rainfall_index' ? 'bg-accent-500/20 text-accent-500' : 'text-base-400 hover:text-base-200'
          }`}
        >
          <CloudRain size={13} aria-hidden="true" />
          Rainfall
        </button>
      </div>
      <button
        onClick={onToggleCompare}
        aria-pressed={compareMode}
        className={`flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
          compareMode ? 'bg-accent-500/20 text-accent-500' : 'text-base-400 hover:bg-base-700/60 hover:text-base-200'
        }`}
      >
        <GitCompareArrows size={13} aria-hidden="true" />
        {compareMode ? 'Comparing…' : 'Compare'}
      </button>
    </div>
  )
}
