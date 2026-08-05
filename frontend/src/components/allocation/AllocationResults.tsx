import { motion } from 'framer-motion'
import { AlertTriangle, PackageCheck, Home, Sailboat } from 'lucide-react'
import { DeploymentBar } from '@/components/allocation/DeploymentBar'
import { IconGrid } from '@/components/allocation/IconGrid'
import { KeralaSilhouetteInset } from '@/components/allocation/KeralaSilhouetteInset'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import type { AllocateResponse, ZoneFeature } from '@/types/api'

export function AllocationResults({ result, zones }: { result: AllocateResponse; zones: ZoneFeature[] }) {
  const selectedIds = result.deployment_matrix.map((r) => r.zone_id)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="grid flex-1 grid-cols-2 gap-3">
          <div className="interactive-card glass-panel rounded-lg p-4">
            <div className="text-[11px] uppercase tracking-wide text-base-400">Shelters remaining in inventory</div>
            <div className="mono-data text-2xl font-semibold text-base-100">
              <AnimatedNumber value={result.remaining_inventory.shelters} />
            </div>
          </div>
          <div className="interactive-card glass-panel rounded-lg p-4">
            <div className="text-[11px] uppercase tracking-wide text-base-400">Boats remaining in inventory</div>
            <div className="mono-data text-2xl font-semibold text-base-100">
              <AnimatedNumber value={result.remaining_inventory.boats} />
            </div>
          </div>
        </div>
        <div className="sm:w-28">
          <KeralaSilhouetteInset zones={zones} selectedIds={selectedIds} />
        </div>
      </div>

      <div className="space-y-3">
        {result.deployment_matrix.map((row, i) => {
          const hasShortfall = row.unmet_shelter_need > 0 || row.unmet_boat_need > 0
          return (
            <motion.div
              key={row.zone_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
              className="interactive-card glass-panel rounded-lg p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-base-100">{row.zone_id}</h3>
                  <span className="mono-data text-[11px] text-base-500">
                    priority <AnimatedNumber value={row.priority_rank} decimals={2} />
                  </span>
                </div>
                {hasShortfall ? (
                  <span className="flex items-center gap-1 rounded-full border border-[#ef4444]/40 bg-[#ef4444]/15 px-2 py-0.5 text-[11px] font-medium text-[#ef4444]">
                    <AlertTriangle size={11} aria-hidden="true" />
                    Shortfall
                  </span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full border border-[#22c55e]/40 bg-[#22c55e]/15 px-2 py-0.5 text-[11px] font-medium text-[#22c55e]">
                    <PackageCheck size={11} aria-hidden="true" />
                    Fully covered
                  </span>
                )}
              </div>
              <div className="space-y-2.5">
                <DeploymentBar label="Shelters" allocated={row.allocated_shelters} unmet={row.unmet_shelter_need} />
                <DeploymentBar label="Boats" allocated={row.allocated_boats} unmet={row.unmet_boat_need} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-base-600/50 pt-3 sm:grid-cols-2">
                <IconGrid icon={Home} label="Shelters" allocated={row.allocated_shelters} unmet={row.unmet_shelter_need} />
                <IconGrid icon={Sailboat} label="Boats" allocated={row.allocated_boats} unmet={row.unmet_boat_need} />
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
