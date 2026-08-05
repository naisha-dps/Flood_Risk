import { useState } from 'react'
import { Boxes } from 'lucide-react'
import { RiskBadge } from '@/components/ui/RiskBadge'
import { ConstraintModeToggle } from '@/components/allocation/ConstraintModeToggle'
import type { AllocateRequest, ZoneFeature } from '@/types/api'

const fieldClass =
  'min-h-[40px] w-full rounded-md border border-base-600/60 bg-base-800/60 px-3 text-sm text-base-100 outline-none focus:border-accent-500'

interface SelectedZone {
  zone: ZoneFeature
  distanceKm: number
}

export function AllocationForm({
  zones,
  onSubmit,
  isPending,
}: {
  zones: ZoneFeature[]
  onSubmit: (payload: AllocateRequest) => void
  isPending: boolean
}) {
  const sortedByRisk = [...zones].sort((a, b) => b.properties.current_risk - a.properties.current_risk)
  const [selected, setSelected] = useState<Record<string, SelectedZone>>(() => {
    const initial: Record<string, SelectedZone> = {}
    sortedByRisk.slice(0, 5).forEach((z) => {
      initial[z.properties.zone_id] = { zone: z, distanceKm: 15 }
    })
    return initial
  })
  const [constraintMode, setConstraintMode] = useState('standard')
  const [availableShelters, setAvailableShelters] = useState(500)
  const [availableBoats, setAvailableBoats] = useState(50)

  const toggleZone = (zone: ZoneFeature) => {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[zone.properties.zone_id]) {
        delete next[zone.properties.zone_id]
      } else {
        next[zone.properties.zone_id] = { zone, distanceKm: 15 }
      }
      return next
    })
  }

  const setDistance = (zoneId: string, distanceKm: number) => {
    setSelected((prev) => ({ ...prev, [zoneId]: { ...prev[zoneId], distanceKm } }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const active_zones = Object.values(selected).map(({ zone, distanceKm }) => ({
      zone_id: zone.properties.zone_id,
      risk_score: zone.properties.current_risk,
      population: zone.properties.population,
      distance_km: distanceKm,
    }))
    if (active_zones.length === 0) return
    onSubmit({
      active_zones,
      constraint_mode: constraintMode,
      available_shelters: availableShelters,
      available_boats: availableBoats,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel space-y-4 rounded-xl p-4">
      <div>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-base-400">
          Active zones ({Object.keys(selected).length} selected)
        </h3>
        <div className="scrollbar-thin max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {sortedByRisk.map((zone) => {
            const isSelected = Boolean(selected[zone.properties.zone_id])
            return (
              <div
                key={zone.properties.zone_id}
                className={`flex flex-wrap items-center gap-2 rounded-md border px-2.5 py-2 transition-colors ${
                  isSelected ? 'border-accent-500/40 bg-accent-500/10' : 'border-base-600/50 bg-base-800/40'
                }`}
              >
                <label className="flex min-h-[36px] flex-1 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleZone(zone)}
                    className="h-4 w-4 accent-accent-500"
                  />
                  <span className="text-base-100">{zone.properties.zone_id}</span>
                  <RiskBadge score={zone.properties.current_risk} size="sm" />
                </label>
                {isSelected && (
                  <label className="flex items-center gap-1.5 text-xs text-base-400">
                    Distance
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={selected[zone.properties.zone_id].distanceKm}
                      onChange={(e) => setDistance(zone.properties.zone_id, Number(e.target.value))}
                      className="mono-data h-8 w-16 rounded border border-base-600/60 bg-base-800/70 px-1.5 text-base-100 outline-none focus:border-accent-500"
                    />
                    km
                  </label>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <ConstraintModeToggle value={constraintMode} onChange={setConstraintMode} />
        <div className="flex flex-col gap-1">
          <label htmlFor="available-shelters" className="text-xs text-base-400">Available shelters</label>
          <input
            id="available-shelters"
            type="number"
            min={0}
            value={availableShelters}
            onChange={(e) => setAvailableShelters(Number(e.target.value))}
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="available-boats" className="text-xs text-base-400">Available boats</label>
          <input
            id="available-boats"
            type="number"
            min={0}
            value={availableBoats}
            onChange={(e) => setAvailableBoats(Number(e.target.value))}
            className={fieldClass}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending || Object.keys(selected).length === 0}
        className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-accent-500 text-sm font-semibold text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:px-6"
      >
        <Boxes size={16} aria-hidden="true" />
        {isPending ? 'Calculating allocation…' : 'Calculate Resource Allocation'}
      </button>
    </form>
  )
}
