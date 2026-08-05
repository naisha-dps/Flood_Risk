import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { AgentRunForm } from '@/components/agent/AgentRunForm'
import { AgentPipeline } from '@/components/agent/AgentPipeline'
import { ApproveRejectBar } from '@/components/agent/ApproveRejectBar'
import { AuditTrailTab } from '@/components/agent/AuditTrailTab'
import { TypewriterText } from '@/components/ui/TypewriterText'
import { ErrorState } from '@/components/ui/StateViews'
import { PipelineShimmer } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'
import { useAgentRun } from '@/hooks/useAgent'
import type { AgentRunResponse } from '@/types/api'

type Tab = 'run' | 'audit'

export function AgentMonitorRoute() {
  const [tab, setTab] = useState<Tab>('run')
  const [result, setResult] = useState<AgentRunResponse | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [replayKey, setReplayKey] = useState(0)
  const agentRun = useAgentRun()

  const handleSubmit: React.ComponentProps<typeof AgentRunForm>['onSubmit'] = (payload) => {
    setResult(null)
    setReplayKey(0)
    agentRun.mutate(payload, { onSuccess: setResult })
  }

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-base-600/60 bg-base-800/40 p-1 sm:w-fit">
            {(['run', 'audit'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`min-h-[40px] flex-1 rounded-md px-4 text-sm font-medium transition-colors sm:flex-none ${
                  tab === t ? 'bg-accent-500/15 text-accent-500' : 'text-base-400 hover:text-base-200'
                }`}
              >
                {t === 'run' ? 'Run Orchestration' : 'Audit Trail'}
              </button>
            ))}
          </div>

          <button
            onClick={() => setSoundEnabled((v) => !v)}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute stage-complete sound cues' : 'Unmute stage-complete sound cues'}
            className={`flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              soundEnabled
                ? 'border-accent-500/40 bg-accent-500/15 text-accent-500'
                : 'border-base-600/60 text-base-400 hover:text-base-200'
            }`}
          >
            {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            <span className="hidden sm:inline">Sound cues</span>
          </button>
        </div>

        {tab === 'run' ? (
          <>
            <AgentRunForm onSubmit={handleSubmit} isPending={agentRun.isPending} />

            {agentRun.isPending && <PipelineShimmer />}

            {agentRun.isError && (
              <ErrorState message={extractErrorMessage(agentRun.error)} onRetry={() => agentRun.mutate(agentRun.variables!)} />
            )}

            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <div className="glass-panel flex items-start justify-between gap-3 rounded-lg p-4">
                    <div>
                      <h2 className="mb-1 text-xs font-semibold uppercase tracking-wide text-base-400">
                        Coordinator Summary
                      </h2>
                      <p key={`summary-${replayKey}`} className="text-sm text-base-200">
                        <TypewriterText text={result.coordinator_summary} speedMsPerChar={8} />
                      </p>
                    </div>
                    <button
                      onClick={() => setReplayKey((k) => k + 1)}
                      className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-md border border-base-600/60 px-3 text-xs font-medium text-base-300 transition-colors hover:bg-base-700/60"
                    >
                      <RotateCcw size={13} aria-hidden="true" />
                      Replay
                    </button>
                  </div>

                  <AgentPipeline key={`pipeline-${replayKey}`} steps={result.execution_chain} soundEnabled={soundEnabled} />

                  {result.status === 'pending_approval' && result.run_id && (
                    <ApproveRejectBar runId={result.run_id} onApproved={setResult} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <AuditTrailTab />
        )}
      </div>
    </div>
  )
}
