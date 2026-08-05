import { useMemo } from 'react'
import { motion } from 'framer-motion'
import type { ZoneFeature } from '@/types/api'

interface Point {
  id: string
  x: number
  y: number
}

/** Small schematic inset plotting each district at its real centroid (derived
 * from the actual /zones/ polygon, not a hand-drawn map) so geographic context
 * isn't lost while looking at the allocation bars below. */
export function KeralaSilhouetteInset({
  zones,
  selectedIds,
}: {
  zones: ZoneFeature[]
  selectedIds: string[]
}) {
  const points = useMemo<Point[]>(() => {
    if (zones.length === 0) return []

    const centroids = zones.map((z) => {
      const ring = z.geometry.coordinates[0]
      const lons = ring.map((c) => c[0])
      const lats = ring.map((c) => c[1])
      return {
        id: z.properties.zone_id,
        lon: (Math.min(...lons) + Math.max(...lons)) / 2,
        lat: (Math.min(...lats) + Math.max(...lats)) / 2,
      }
    })

    const minLon = Math.min(...centroids.map((c) => c.lon))
    const maxLon = Math.max(...centroids.map((c) => c.lon))
    const minLat = Math.min(...centroids.map((c) => c.lat))
    const maxLat = Math.max(...centroids.map((c) => c.lat))
    const padX = 14
    const padY = 10
    const w = 100 - padX * 2
    const h = 160 - padY * 2

    return centroids.map((c) => ({
      id: c.id,
      x: padX + ((c.lon - minLon) / (maxLon - minLon || 1)) * w,
      // invert lat -> svg y (north/high-lat at top)
      y: padY + (1 - (c.lat - minLat) / (maxLat - minLat || 1)) * h,
    }))
  }, [zones])

  return (
    <div className="glass-panel flex flex-col items-center gap-1 rounded-lg p-3">
      <svg width={100} height={160} viewBox="0 0 100 160" className="overflow-visible">
        {points.map((p) => {
          const selected = selectedIds.includes(p.id)
          return (
            <g key={p.id}>
              {selected && (
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={3}
                  fill="none"
                  stroke="#2dd4ff"
                  strokeWidth={1}
                  initial={{ r: 3, opacity: 0.8 }}
                  animate={{ r: 8, opacity: 0 }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
              <motion.circle
                cx={p.x}
                cy={p.y}
                initial={false}
                animate={{ r: selected ? 3.2 : 1.8, fill: selected ? '#2dd4ff' : 'rgba(226,232,240,0.35)' }}
                transition={{ duration: 0.25 }}
              />
            </g>
          )
        })}
      </svg>
      <span className="text-[10px] text-base-500">Selected districts</span>
    </div>
  )
}
