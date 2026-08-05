import { useEffect, useRef } from 'react'
import {
  Map as MapLibreMap,
  NavigationControl,
  type StyleSpecification,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type ExpressionSpecification,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { ZonesResponse } from '@/types/api'

const KERALA_CENTER: [number, number] = [76.4, 10.35]

const BASEMAP_STYLE: StyleSpecification = {
  version: 8,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    'osm-raster': {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: 'osm-raster-layer',
      type: 'raster',
      source: 'osm-raster',
      paint: { 'raster-brightness-max': 0.35, 'raster-saturation': -0.7, 'raster-contrast': 0.1 },
    },
  ],
}

const ZONES_SOURCE_ID = 'kerala-zones'
const EXTRUSION_LAYER_ID = 'kerala-zones-extrusion'
const OUTLINE_LAYER_ID = 'kerala-zones-outline'
const LABEL_LAYER_ID = 'kerala-zones-label'

/** Extrusion heights are deliberately exaggerated (meters) so risk differences read clearly at this zoom -- not a real-world scale. */
const MIN_HEIGHT_M = 4000
const MAX_HEIGHT_M = 150000

/** Districts at or above this risk score get a slow breathing glow to signal ongoing urgency. */
const PULSE_RISK_THRESHOLD = 0.5

export type ColorMode = 'current_risk' | 'rainfall_index'

function targetHeight(risk: number) {
  return MIN_HEIGHT_M + Math.max(0, Math.min(1, risk)) * (MAX_HEIGHT_M - MIN_HEIGHT_M)
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function colorExpression(field: ColorMode): ExpressionSpecification {
  return [
    'interpolate',
    ['linear'],
    ['get', field],
    0,
    '#22c55e',
    0.25,
    '#84cc16',
    0.5,
    '#eab308',
    0.7,
    '#f97316',
    1,
    '#ef4444',
  ]
}

interface RiskMapProps {
  zones: ZonesResponse
  activeDistrict: string | null
  compareDistricts?: string[]
  colorMode: ColorMode
  onSelectDistrict: (zoneId: string, point: { x: number; y: number }) => void
  onHoverMove?: (point: { x: number; y: number } | null) => void
}

export function RiskMap({
  zones,
  activeDistrict,
  compareDistricts = [],
  colorMode,
  onSelectDistrict,
  onHoverMove,
}: RiskMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const onSelectRef = useRef(onSelectDistrict)
  onSelectRef.current = onSelectDistrict
  const onHoverMoveRef = useRef(onHoverMove)
  onHoverMoveRef.current = onHoverMove
  const hoveredIdRef = useRef<number | null>(null)
  const reducedMotionRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Map + layers: created once
  useEffect(() => {
    if (!containerRef.current) return

    const map = new MapLibreMap({
      container: containerRef.current,
      style: BASEMAP_STYLE,
      center: KERALA_CENTER,
      zoom: 6.8,
      pitch: 55,
      bearing: -12,
      attributionControl: { compact: true },
    })
    mapRef.current = map

    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right')

    map.on('load', () => {
      map.addSource(ZONES_SOURCE_ID, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        generateId: true,
      })

      map.addLayer({
        id: EXTRUSION_LAYER_ID,
        type: 'fill-extrusion',
        source: ZONES_SOURCE_ID,
        paint: {
          'fill-extrusion-color': colorExpression('current_risk'),
          'fill-extrusion-color-transition': { duration: 700 },
          'fill-extrusion-height': ['coalesce', ['get', 'anim_height'], 0],
          'fill-extrusion-base': 0,
          'fill-extrusion-opacity': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            0.98,
            ['>=', ['get', 'current_risk'], PULSE_RISK_THRESHOLD],
            ['coalesce', ['feature-state', 'pulse'], 0.8],
            0.8,
          ],
        },
      })

      map.addLayer({
        id: OUTLINE_LAYER_ID,
        type: 'line',
        source: ZONES_SOURCE_ID,
        paint: {
          'line-color': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            '#2dd4ff',
            ['>=', ['get', 'current_risk'], PULSE_RISK_THRESHOLD],
            '#ef4444',
            'rgba(226,232,240,0.35)',
          ],
          'line-width': [
            'case',
            ['boolean', ['feature-state', 'selected'], false],
            3,
            ['>=', ['get', 'current_risk'], PULSE_RISK_THRESHOLD],
            ['coalesce', ['feature-state', 'pulseWidth'], 1.5],
            1,
          ],
        },
      })

      map.addLayer({
        id: LABEL_LAYER_ID,
        type: 'symbol',
        source: ZONES_SOURCE_ID,
        layout: {
          'text-field': ['get', 'zone_id'],
          'text-font': ['Noto Sans Regular'],
          'text-size': 13,
          'text-anchor': 'center',
          'text-allow-overlap': true,
        },
        paint: {
          'text-color': '#e7ecf3',
          'text-halo-color': '#05070b',
          'text-halo-width': 1.4,
          // Hidden by default -- fades in only on hover/proximity so the map stays clean until explored.
          'text-opacity': ['case', ['boolean', ['feature-state', 'hovered'], false], 0.95, 0],
          'text-opacity-transition': { duration: 200 },
        },
      })

      map.on('mouseenter', EXTRUSION_LAYER_ID, () => {
        map.getCanvas().style.cursor = 'pointer'
      })
      map.on('mouseleave', EXTRUSION_LAYER_ID, () => {
        map.getCanvas().style.cursor = ''
        if (hoveredIdRef.current !== null) {
          map.setFeatureState({ source: ZONES_SOURCE_ID, id: hoveredIdRef.current }, { hovered: false })
          hoveredIdRef.current = null
        }
        onHoverMoveRef.current?.(null)
      })
      map.on('mousemove', EXTRUSION_LAYER_ID, (e: MapLayerMouseEvent) => {
        onHoverMoveRef.current?.({ x: e.point.x, y: e.point.y })
        const id = e.features?.[0]?.id
        if (typeof id !== 'number' || id === hoveredIdRef.current) return
        if (hoveredIdRef.current !== null) {
          map.setFeatureState({ source: ZONES_SOURCE_ID, id: hoveredIdRef.current }, { hovered: false })
        }
        map.setFeatureState({ source: ZONES_SOURCE_ID, id }, { hovered: true })
        hoveredIdRef.current = id
      })
      map.on('click', EXTRUSION_LAYER_ID, (e: MapLayerMouseEvent) => {
        const feature = e.features?.[0]
        const zoneId = feature?.properties?.zone_id
        if (typeof zoneId !== 'string') return

        // Approximate the drill-down panel's resting position (top-right, ~400px wide)
        // so the panel can animate in from wherever the user actually clicked.
        const containerWidth = containerRef.current?.clientWidth ?? window.innerWidth
        const panelCenterX = containerWidth - 16 - 200
        const panelCenterY = 16 + 260
        onSelectRef.current(zoneId, { x: e.point.x - panelCenterX, y: e.point.y - panelCenterY })
      })
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // View toggle: cross-fade the extrusion color between Risk and Rainfall lenses.
  // Geometry (height, position) is untouched -- only the paint property changes,
  // and MapLibre smoothly interpolates it via the color-transition set above.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.getLayer(EXTRUSION_LAYER_ID)) return
    map.setPaintProperty(EXTRUSION_LAYER_ID, 'fill-extrusion-color', colorExpression(colorMode))
  }, [colorMode])

  // Load data + staggered grow-in animation whenever zones data changes
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const applyData = () => {
      const source = map.getSource(ZONES_SOURCE_ID) as GeoJSONSource | undefined
      if (!source) return

      const features = zones.features.map((f) => ({
        ...f,
        properties: { ...f.properties, anim_height: 0 },
      }))
      source.setData({ type: 'FeatureCollection', features })

      const startTime = performance.now()
      const STAGGER_MS = 50
      const DURATION_MS = 550

      let frame: number
      const tick = (now: number) => {
        const elapsed = now - startTime
        let allDone = true

        const nextFeatures = zones.features.map((f, i) => {
          const localElapsed = elapsed - i * STAGGER_MS
          const t = Math.max(0, Math.min(1, localElapsed / DURATION_MS))
          if (t < 1) allDone = false
          const height = targetHeight(f.properties.current_risk) * easeOutCubic(t)
          return { ...f, properties: { ...f.properties, anim_height: height } }
        })

        source.setData({ type: 'FeatureCollection', features: nextFeatures })

        if (!allDone) {
          frame = requestAnimationFrame(tick)
        }
      }
      frame = requestAnimationFrame(tick)

      return () => cancelAnimationFrame(frame)
    }

    if (map.isStyleLoaded() && map.getSource(ZONES_SOURCE_ID)) {
      applyData()
    } else {
      map.once('load', applyData)
    }
  }, [zones])

  // Continuous breathing/pulse glow for Severe & High risk districts -- keeps the
  // map feeling alive even when nobody is interacting with it.
  useEffect(() => {
    const map = mapRef.current
    if (!map || reducedMotionRef.current) return

    let frame: number
    const highRiskIndices = zones.features
      .map((f, i) => ({ f, i }))
      .filter(({ f }) => f.properties.current_risk >= PULSE_RISK_THRESHOLD)

    if (highRiskIndices.length === 0) return

    const tick = (now: number) => {
      if (!map.getSource(ZONES_SOURCE_ID)) {
        frame = requestAnimationFrame(tick)
        return
      }
      const wave = Math.sin(now / 900) // ~5.6s full breath cycle
      const pulse = 0.72 + ((wave + 1) / 2) * 0.28 // oscillate opacity between 0.72 and 1.0
      const pulseWidth = 1.5 + ((wave + 1) / 2) * 2.5 // oscillate outline width between 1.5 and 4

      highRiskIndices.forEach(({ i }) => {
        map.setFeatureState({ source: ZONES_SOURCE_ID, id: i }, { pulse, pulseWidth })
      })

      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [zones])

  // Selected-feature highlight -- covers both the single drill-down panel selection
  // and the (possibly two) districts picked in comparison mode.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.getSource(ZONES_SOURCE_ID)) return

    const highlighted = new Set([activeDistrict, ...compareDistricts].filter(Boolean))
    zones.features.forEach((f, i) => {
      map.setFeatureState(
        { source: ZONES_SOURCE_ID, id: i },
        { selected: highlighted.has(f.properties.zone_id) },
      )
    })
  }, [activeDistrict, compareDistricts, zones])

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="application"
      aria-label="3D risk map of Kerala districts"
    />
  )
}
