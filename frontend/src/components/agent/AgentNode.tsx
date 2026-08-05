import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, GitBranch, Truck, Megaphone, Check, X, BookOpen } from 'lucide-react'
import { RiskBadge } from '@/components/ui/RiskBadge'
import { FallbackBadge } from '@/components/ui/FallbackBadge'
import { TypewriterText } from '@/components/ui/TypewriterText'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { MiniGauge } from '@/components/ui/MiniGauge'
import { playPing } from '@/lib/sound'
import type { ExecutionStep } from '@/types/api'

const AGENT_ICON: Record<ExecutionStep['agent'], React.ComponentType<{ size?: number; className?: string }>> = {
  'Risk Assessment Agent': Activity,
  'Coordinator Router Agent': GitBranch,
  'Resource Logistics Agent': Truck,
  'Comms & Alerting Agent': Megaphone,
}

/** Priority score is unbounded (risk * population / distance); this reference
 * value is a soft visual cap for the gauge, not a hard business threshold. */
const PRIORITY_GAUGE_REFERENCE = 100_000

function RoutingChip({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
        active ? 'border-[#22c55e]/40 bg-[#22c55e]/15 text-[#22c55e]' : 'border-base-500/40 bg-base-700/40 text-base-400'
      }`}
    >
      {active ? <Check size={11} aria-hidden="true" /> : <X size={11} aria-hidden="true" />}
      {label}
    </span>
  )
}

function StatusDot({ status }: { status: 'active' | 'complete' }) {
  if (status === 'active') {
    return (
      <span className="relative flex h-2.5 w-2.5" title="Working…">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-500 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-500" />
      </span>
    )
  }
  return <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#22c55e]" title="Complete" />
}

export function AgentNode({
  step,
  index,
  soundEnabled = false,
}: {
  step: ExecutionStep
  index: number
  soundEnabled?: boolean
}) {
  const Icon = AGENT_ICON[step.agent]
  const isFallback = step.action.toLowerCase().includes('fallback')
  const [status, setStatus] = useState<'active' | 'complete'>('active')

  const handleReasoningDone = () => {
    setStatus('complete')
    if (soundEnabled) playPing()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: index * 0.45, ease: 'easeOut' }}
      className="interactive-card glass-panel flex w-full shrink-0 flex-col gap-3 rounded-xl p-4 md:w-[300px]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/15 text-accent-500">
            <Icon size={16} aria-hidden="true" />
          </span>
          <h3 className="text-sm font-semibold text-base-100">{step.agent}</h3>
        </div>
        <div className="flex items-center gap-2">
          {isFallback && <FallbackBadge />}
          <StatusDot status={status} />
        </div>
      </div>

      <p className="text-xs text-base-400">{step.action}</p>

      <p className="text-sm leading-relaxed text-base-200">
        <TypewriterText text={step.reasoning} onDone={handleReasoningDone} />
      </p>

      {step.agent === 'Risk Assessment Agent' && (
        <div className="space-y-2 border-t border-base-600/50 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-base-400">Risk score</span>
            <RiskBadge score={step.risk_score} size="sm" />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-base-400">Model source</span>
            <span className="mono-data text-base-200">{step.used_ml_model ? 'XGBoost (live model)' : 'Deterministic heuristic'}</span>
          </div>
          {step.historical_context && (
            <div className="flex items-start gap-2 rounded-md bg-base-800/60 p-2 text-[11px] text-base-400">
              <BookOpen size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <span className="text-base-300">{step.historical_context.source}: </span>
                {step.historical_context.retrieved_context}
              </div>
            </div>
          )}
        </div>
      )}

      {step.agent === 'Coordinator Router Agent' && (
        <div className="flex gap-2 border-t border-base-600/50 pt-3">
          <RoutingChip label="Logistics" active={step.run_logistics} />
          <RoutingChip label="Comms" active={step.run_comms} />
        </div>
      )}

      {step.agent === 'Resource Logistics Agent' && (
        <div className="space-y-3 border-t border-base-600/50 pt-3">
          {(() => {
            const totalNeed = step.allocation.shelters + step.allocation.boats + step.shortfall.shelters + step.shortfall.boats
            const totalShort = step.shortfall.shelters + step.shortfall.boats
            const shortfallSeverity = totalNeed > 0 ? totalShort / totalNeed : 0
            return (
              <div className="flex items-center justify-center gap-4">
                <MiniGauge
                  value={Math.min(1, step.priority_score / PRIORITY_GAUGE_REFERENCE)}
                  displayValue={step.priority_score}
                  label="Priority"
                  color="#2dd4ff"
                />
                <MiniGauge
                  value={shortfallSeverity}
                  displayValue={Math.round(shortfallSeverity * 100)}
                  label="Shortfall %"
                  color={shortfallSeverity > 0 ? '#ef4444' : '#22c55e'}
                />
              </div>
            )
          })()}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md bg-base-800/60 p-2">
              <div className="text-base-400">Shelters allocated</div>
              <div className="mono-data text-base-100">
                <AnimatedNumber value={step.allocation.shelters} />
              </div>
              {step.shortfall.shelters > 0 && (
                <div className="mono-data text-[#ef4444]">
                  -<AnimatedNumber value={step.shortfall.shelters} /> short
                </div>
              )}
            </div>
            <div className="rounded-md bg-base-800/60 p-2">
              <div className="text-base-400">Boats allocated</div>
              <div className="mono-data text-base-100">
                <AnimatedNumber value={step.allocation.boats} />
              </div>
              {step.shortfall.boats > 0 && (
                <div className="mono-data text-[#ef4444]">
                  -<AnimatedNumber value={step.shortfall.boats} /> short
                </div>
              )}
            </div>
          </div>
          {step.has_shortfall && (
            <div className="rounded-md border border-[#ef4444]/40 bg-[#ef4444]/10 px-2 py-1.5 text-[11px] text-[#ef4444]">
              Critical shortfall detected — demand exceeds available inventory.
            </div>
          )}
          {step.visualization && (
            <img
              src={step.visualization}
              alt="Resource allocation vs shortfall chart"
              className="w-full rounded-md border border-base-600/50 bg-white"
            />
          )}
        </div>
      )}

      {step.agent === 'Comms & Alerting Agent' && (
        <div className="space-y-2 border-t border-base-600/50 pt-3">
          <span
            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              step.alert_level === 'CRITICAL' ? 'bg-[#ef4444]/15 text-[#ef4444]' : 'bg-[#eab308]/15 text-[#eab308]'
            }`}
          >
            {step.alert_level}
          </span>
          <p className="rounded-md bg-base-800/60 p-2 text-xs italic text-base-200">"{step.generated_message}"</p>
        </div>
      )}
    </motion.div>
  )
}
