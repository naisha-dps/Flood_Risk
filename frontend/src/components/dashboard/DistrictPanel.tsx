import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Play, Sparkles } from 'lucide-react'
import { usePredict } from '@/hooks/usePredict'
import { useAppStore } from '@/store/useAppStore'
import { RiskGauge } from '@/components/dashboard/RiskGauge'
import { ShapChart } from '@/components/dashboard/ShapChart'
import { RiskBadge } from '@/components/ui/RiskBadge'
import { ErrorState } from '@/components/ui/StateViews'
import { PredictionShimmer } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'
import type { ZoneFeature } from '@/types/api'

interface DistrictPanelProps {
  zone: ZoneFeature
  onClose: () => void
  autoRun?: boolean
}

const MAX_ORIGIN_OFFSET = 320

export function DistrictPanel({ zone, onClose, autoRun = false }: DistrictPanelProps) {
  const { jjas, annual } = useAppStore((s) => s.districtInputs)
  const setDistrictInputs = useAppStore((s) => s.setDistrictInputs)
  const clickOrigin = useAppStore((s) => s.mapClickOrigin)
  const predict = usePredict()

  const handleRun = () => {
    predict.mutate({
      district_name: zone.properties.zone_id,
      final_jjas: jjas,
      final_annual: annual,
    })
  }

  useEffect(() => {
    if (autoRun) handleRun()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const clamp = (v: number) => Math.max(-MAX_ORIGIN_OFFSET, Math.min(MAX_ORIGIN_OFFSET, v))
  const originX = clickOrigin ? clamp(clickOrigin.x) : 40
  const originY = clickOrigin ? clamp(clickOrigin.y) : 0

  return (
    <motion.aside
      initial={{ x: originX, y: originY, scale: 0.5, opacity: 0 }}
      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      exit={{ x: originX, y: originY, scale: 0.5, opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel scrollbar-thin absolute right-4 top-4 z-10 w-[min(92vw,400px)] max-h-[calc(100%-2rem)] overflow-y-auto rounded-xl p-5"
      aria-label={`Risk detail panel for ${zone.properties.zone_id}`}
    >
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="flex items-center gap-1.5 font-display text-lg font-semibold text-base-100">
            {zone.properties.zone_id}
            {autoRun && <Sparkles size={14} className="text-accent-500" aria-label="Auto-demo" />}
          </h2>
          <p className="mono-data text-xs text-base-400">
            Population {zone.properties.population.toLocaleString()}
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close district panel"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-base-400 transition-colors hover:bg-base-700/60 hover:text-base-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between rounded-lg border border-base-600/60 bg-base-800/60 px-3 py-2.5">
        <span className="text-sm text-base-300">Current zone risk</span>
        <RiskBadge score={zone.properties.current_risk} />
      </div>

      <div className="mb-5 space-y-4">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-base-300">
            <label htmlFor="jjas-input">JJAS (monsoon) rainfall</label>
            <span className="mono-data text-base-100">{jjas} mm</span>
          </div>
          <input
            id="jjas-input"
            type="range"
            min={500}
            max={4500}
            step={10}
            value={jjas}
            onChange={(e) => setDistrictInputs({ jjas: Number(e.target.value), annual })}
            className="h-[44px] w-full accent-accent-500"
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs text-base-300">
            <label htmlFor="annual-input">Annual rainfall</label>
            <span className="mono-data text-base-100">{annual} mm</span>
          </div>
          <input
            id="annual-input"
            type="range"
            min={800}
            max={6500}
            step={10}
            value={annual}
            onChange={(e) => setDistrictInputs({ jjas, annual: Number(e.target.value) })}
            className="h-[44px] w-full accent-accent-500"
          />
        </div>

        <button
          onClick={handleRun}
          disabled={predict.isPending}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-accent-500 text-sm font-semibold text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Play size={16} aria-hidden="true" />
          {predict.isPending ? 'Running prediction…' : 'Run Prediction'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {predict.isPending && (
          <motion.div key="loading" exit={{ opacity: 0 }}>
            <PredictionShimmer />
          </motion.div>
        )}
        {predict.isError && (
          <motion.div key="error" exit={{ opacity: 0 }}>
            <ErrorState message={extractErrorMessage(predict.error)} onRetry={handleRun} />
          </motion.div>
        )}
        {predict.isSuccess && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-5"
          >
            <div className="flex flex-col items-center gap-3 rounded-lg border border-base-600/60 bg-base-800/40 py-4">
              <RiskGauge value={predict.data.prediction_result.risk_score_probability} />
              <RiskBadge score={predict.data.prediction_result.risk_score_probability} size="lg" />
              <p className="px-4 text-center text-sm text-base-300">{predict.data.prediction_result.message}</p>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-400">
                SHAP feature contributions
              </h3>
              <ShapChart contributions={predict.data.prediction_result.shap_contributions} />
            </div>

            <p className="mono-data text-[10px] text-base-500">
              Record #{predict.data.database_id} · {predict.data.district}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  )
}
