import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { usePredict } from '@/hooks/usePredict'
import { RiskGauge } from '@/components/dashboard/RiskGauge'
import { ShapChart } from '@/components/dashboard/ShapChart'
import { RiskBadge } from '@/components/ui/RiskBadge'
import { ErrorState } from '@/components/ui/StateViews'
import { PredictionShimmer } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'
import type { ZoneFeature } from '@/types/api'

// Fixed baseline so the two districts are compared on equal footing, independent
// of whatever the single-district panel's sliders happen to be set to.
const BASELINE_JJAS = 2200
const BASELINE_ANNUAL = 3200

function ComparisonColumn({ zone }: { zone: ZoneFeature }) {
  const predict = usePredict()

  useEffect(() => {
    predict.mutate({ district_name: zone.properties.zone_id, final_jjas: BASELINE_JJAS, final_annual: BASELINE_ANNUAL })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zone.properties.zone_id])

  return (
    <div className="flex-1 space-y-3 rounded-lg border border-base-600/50 bg-base-800/40 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-base-100">{zone.properties.zone_id}</h3>
        <RiskBadge score={zone.properties.current_risk} size="sm" />
      </div>
      {predict.isPending && <PredictionShimmer />}
      {predict.isError && <ErrorState message={extractErrorMessage(predict.error)} onRetry={() => predict.mutate({ district_name: zone.properties.zone_id, final_jjas: BASELINE_JJAS, final_annual: BASELINE_ANNUAL })} />}
      {predict.isSuccess && (
        <>
          <div className="flex justify-center">
            <RiskGauge value={predict.data.prediction_result.risk_score_probability} />
          </div>
          <ShapChart contributions={predict.data.prediction_result.shap_contributions} />
        </>
      )}
    </div>
  )
}

export function ComparisonPanel({
  zones,
  onClose,
}: {
  zones: [ZoneFeature, ZoneFeature]
  onClose: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="glass-panel scrollbar-thin absolute inset-x-4 bottom-4 z-10 max-h-[70%] overflow-y-auto rounded-xl p-5 sm:inset-x-8"
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-base-100">Comparing districts</h2>
          <p className="text-xs text-base-400">
            Both scored with the same baseline rainfall input (JJAS {BASELINE_JJAS}mm / Annual {BASELINE_ANNUAL}mm) for a fair comparison.
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close comparison"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-base-400 transition-colors hover:bg-base-700/60 hover:text-base-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ComparisonColumn zone={zones[0]} />
        <ComparisonColumn zone={zones[1]} />
      </div>
    </motion.div>
  )
}
