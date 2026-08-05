import { motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { TooltipContentProps, BarShapeProps } from 'recharts'

const LABELS = ['JJAS rainfall', 'Annual rainfall', 'District historical JJAS mean']

const COLOR_INCREASES = '#e66767' // diverging red -- pushes risk up
const COLOR_DECREASES = '#3987e5' // diverging blue -- pushes risk down

interface Row {
  name: string
  value: number
}

function ShapTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload as Row
  const direction = row.value >= 0 ? 'increases' : 'decreases'
  return (
    <div className="glass-panel rounded-md px-3 py-2 text-xs">
      <div className="mb-1 font-medium text-base-100">{row.name}</div>
      <div className="text-base-300">
        <span className="mono-data">{row.value.toFixed(4)}</span> {direction} predicted risk
      </div>
    </div>
  )
}

function DivergingBar(props: BarShapeProps) {
  const { x = 0, y = 0, width = 0, height = 0, index = 0 } = props
  const rawValue = props.value
  const value = Array.isArray(rawValue) ? rawValue[1] : (rawValue ?? 0)
  const positive = value >= 0
  const rx = Math.min(4, height / 2)
  // The baseline (zero) edge stays fixed while the bar grows outward from it.
  const baselineX = positive ? x : x + width

  return (
    <motion.rect
      y={y}
      height={height}
      rx={rx}
      ry={rx}
      fill={positive ? COLOR_INCREASES : COLOR_DECREASES}
      initial={{ x: baselineX, width: 0 }}
      animate={{ x, width }}
      transition={{ duration: 0.55, delay: index * 0.15, ease: 'easeOut' }}
    />
  )
}

export function ShapChart({ contributions }: { contributions: [number, number, number] }) {
  const data: Row[] = contributions.map((value, i) => ({ name: LABELS[i], value }))
  const maxAbs = Math.max(0.001, ...data.map((d) => Math.abs(d.value)))

  return (
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-base-300">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: COLOR_INCREASES }} />
          Increases risk
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: COLOR_DECREASES }} />
          Decreases risk
        </span>
      </div>
      <ResponsiveContainer width="100%" height={170}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 28, bottom: 4, left: 4 }}
          barCategoryGap={14}
        >
          <CartesianGrid horizontal={false} stroke="rgba(226,232,240,0.08)" />
          <XAxis
            type="number"
            domain={[-maxAbs * 1.15, maxAbs * 1.15]}
            tick={{ fill: '#8a9ab3', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => v.toFixed(2)}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={132}
            tick={{ fill: '#c2ccdb', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <ReferenceLine x={0} stroke="rgba(226,232,240,0.25)" />
          <Tooltip content={ShapTooltip} cursor={{ fill: 'rgba(226,232,240,0.04)' }} />
          <Bar dataKey="value" shape={DivergingBar} maxBarSize={20}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.value >= 0 ? COLOR_INCREASES : COLOR_DECREASES} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
