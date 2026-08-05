import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useZones } from '@/hooks/useZones'
import { useAppStore } from '@/store/useAppStore'
import { RiskMap, type ColorMode } from '@/components/dashboard/RiskMap'
import { SummaryStrip } from '@/components/dashboard/SummaryStrip'
import { DistrictPanel } from '@/components/dashboard/DistrictPanel'
import { ComparisonPanel } from '@/components/dashboard/ComparisonPanel'
import { MapControls } from '@/components/dashboard/MapControls'
import { CursorGlowTrail } from '@/components/dashboard/CursorGlowTrail'
import { RainOverlay } from '@/components/dashboard/RainOverlay'
import { ErrorState } from '@/components/ui/StateViews'
import { MapSkeleton } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const IDLE_TIMEOUT_MS = 25_000
const DEMO_STEP_MS = 8_000

const LEGEND_COPY: Record<ColorMode, { label: string; note: string }> = {
  current_risk: { label: 'Low → Severe risk', note: 'Height + color both encode risk. Boundaries are illustrative.' },
  rainfall_index: {
    label: 'Low → High rainfall',
    note: 'Normalized rainfall-risk proxy (a real input to the risk score). Height still reflects overall risk.',
  },
}

export function DashboardRoute() {
  const { data, isLoading, isError, error, refetch } = useZones()
  const activeDistrict = useAppStore((s) => s.activeDistrict)
  const setActiveDistrict = useAppStore((s) => s.setActiveDistrict)
  const setMapClickOrigin = useAppStore((s) => s.setMapClickOrigin)
  const districtInputs = useAppStore((s) => s.districtInputs)
  const setDistrictInputs = useAppStore((s) => s.setDistrictInputs)
  const reducedMotion = usePrefersReducedMotion()

  const [isDemoing, setIsDemoing] = useState(false)
  const [colorMode, setColorMode] = useState<ColorMode>('current_risk')
  const [compareMode, setCompareMode] = useState(false)
  const [compareSelection, setCompareSelection] = useState<string[]>([])
  const [hoverPoint, setHoverPoint] = useState<{ x: number; y: number } | null>(null)
  const lastInteractionRef = useRef(Date.now())
  const demoIndexRef = useRef(0)

  const demoDistricts = useMemo(() => {
    if (!data) return []
    return [...data.features].sort((a, b) => b.properties.current_risk - a.properties.current_risk).slice(0, 3)
  }, [data])

  const registerInteraction = () => {
    lastInteractionRef.current = Date.now()
    if (isDemoing) setIsDemoing(false)
  }

  // Idle detection: any real interaction resets the clock and cancels the demo.
  useEffect(() => {
    if (reducedMotion || demoDistricts.length === 0) return

    const events: (keyof DocumentEventMap)[] = ['pointerdown', 'mousemove', 'keydown', 'wheel', 'touchstart']
    events.forEach((evt) => document.addEventListener(evt, registerInteraction, { passive: true }))

    const interval = window.setInterval(() => {
      const idleFor = Date.now() - lastInteractionRef.current
      if (idleFor >= IDLE_TIMEOUT_MS && !isDemoing) {
        setIsDemoing(true)
      }
    }, 2000)

    return () => {
      events.forEach((evt) => document.removeEventListener(evt, registerInteraction))
      window.clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, demoDistricts.length, isDemoing])

  // Demo cycle: step through the preset districts every DEMO_STEP_MS while active.
  useEffect(() => {
    if (!isDemoing || demoDistricts.length === 0) return

    const runStep = () => {
      const district = demoDistricts[demoIndexRef.current % demoDistricts.length]
      setMapClickOrigin(null)
      setDistrictInputs({
        jjas: Math.round(1800 + district.properties.current_risk * 1800),
        annual: Math.round(2600 + district.properties.current_risk * 2400),
      })
      setActiveDistrict(district.properties.zone_id)
      demoIndexRef.current += 1
    }

    runStep()
    const interval = window.setInterval(runStep, DEMO_STEP_MS)
    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDemoing, demoDistricts])

  if (isLoading) {
    return <MapSkeleton />
  }

  if (isError || !data) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <ErrorState message={extractErrorMessage(error) ?? 'Failed to load zone data.'} onRetry={() => refetch()} />
      </div>
    )
  }

  const activeZone = data.features.find((f) => f.properties.zone_id === activeDistrict) ?? null
  const compareZones = data.features.filter((f) => compareSelection.includes(f.properties.zone_id))

  const avgRisk = data.features.reduce((sum, f) => sum + f.properties.current_risk, 0) / data.features.length
  const rainIntensity = activeZone ? Math.min(1, districtInputs.jjas / 4500) : avgRisk * 0.6

  const handleToggleCompare = () => {
    registerInteraction()
    setCompareMode((v) => !v)
    setCompareSelection([])
    setActiveDistrict(null)
  }

  const handleSelectDistrict = (zoneId: string, point: { x: number; y: number }) => {
    registerInteraction()
    if (compareMode) {
      setCompareSelection((prev) => {
        if (prev.includes(zoneId)) return prev.filter((z) => z !== zoneId)
        if (prev.length >= 2) return [prev[1], zoneId]
        return [...prev, zoneId]
      })
      return
    }
    setMapClickOrigin(point)
    setActiveDistrict(zoneId)
  }

  const handleClose = () => {
    registerInteraction()
    setActiveDistrict(null)
  }

  const legend = LEGEND_COPY[colorMode]

  return (
    <div className="relative flex h-full flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
        <div className="pointer-events-auto">
          <SummaryStrip zones={data} />
        </div>
      </div>

      <div className="relative flex-1">
        <RiskMap
          zones={data}
          activeDistrict={activeDistrict}
          compareDistricts={compareSelection}
          colorMode={colorMode}
          onSelectDistrict={handleSelectDistrict}
          onHoverMove={setHoverPoint}
        />
        <CursorGlowTrail point={hoverPoint} />
        <RainOverlay intensity={rainIntensity} />

        <MapControls
          colorMode={colorMode}
          onColorModeChange={(mode) => {
            registerInteraction()
            setColorMode(mode)
          }}
          compareMode={compareMode}
          onToggleCompare={handleToggleCompare}
        />

        <div className="glass-panel pointer-events-none absolute bottom-4 left-4 z-10 rounded-lg px-3 py-2 text-[11px] text-base-300">
          <div className="mb-1 font-medium text-base-100">{legend.label}</div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-6 rounded-sm" style={{ background: 'linear-gradient(90deg,#22c55e,#eab308,#ef4444)' }} />
          </div>
          <div className="mt-1 text-base-500">{legend.note}</div>
        </div>

        {compareMode && compareSelection.length < 2 && (
          <div className="glass-panel pointer-events-none absolute left-1/2 top-56 z-10 -translate-x-1/2 rounded-lg px-3 py-2 text-[11px] text-accent-500 sm:top-28">
            Select {2 - compareSelection.length} more district{compareSelection.length === 0 ? 's' : ''} to compare
          </div>
        )}

        {isDemoing && (
          <div className="glass-panel pointer-events-none absolute bottom-4 right-4 z-10 rounded-lg px-3 py-2 text-[11px] text-accent-500">
            Auto-demo running — move the mouse to take over
          </div>
        )}

        <AnimatePresence>
          {!compareMode && activeZone && (
            <DistrictPanel
              key={activeZone.properties.zone_id}
              zone={activeZone}
              onClose={handleClose}
              autoRun={isDemoing}
            />
          )}
          {compareMode && compareZones.length === 2 && (
            <ComparisonPanel
              key="comparison"
              zones={[compareZones[0], compareZones[1]]}
              onClose={() => setCompareSelection([])}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
