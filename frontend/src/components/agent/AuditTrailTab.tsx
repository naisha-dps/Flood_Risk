import { useState } from 'react'
import { FileText } from 'lucide-react'
import { useAgentRuns } from '@/hooks/useAgent'
import { ErrorState, EmptyState } from '@/components/ui/StateViews'
import { ListSkeleton } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'
import { BriefingModal } from '@/components/agent/BriefingModal'

const STATUS_STYLES: Record<string, string> = {
  pending_approval: 'bg-[#eab308]/15 text-[#eab308] border-[#eab308]/40',
  executed: 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/40',
  completed: 'bg-accent-500/15 text-accent-500 border-accent-500/40',
}

export function AuditTrailTab() {
  const { data, isLoading, isError, error, refetch } = useAgentRuns(true)
  const [briefingRunId, setBriefingRunId] = useState<string | null>(null)

  if (isLoading) return <ListSkeleton rows={4} />
  if (isError) return <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />
  if (!data || data.runs.length === 0) return <EmptyState message="No agent runs recorded yet." />

  return (
    <div className="space-y-2">
      {data.runs.map((run) => (
        <button
          key={run.run_id}
          onClick={() => setBriefingRunId(run.run_id)}
          className="interactive-card glass-panel flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <FileText size={16} className="text-base-400" aria-hidden="true" />
            <div>
              <div className="text-sm font-medium text-base-100">{run.district}</div>
              <div className="mono-data text-[11px] text-base-500">
                {run.run_id} · {new Date(run.created_at).toLocaleString()}
              </div>
            </div>
          </div>
          <span
            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[run.status] ?? 'border-base-500/40 bg-base-700/40 text-base-300'}`}
          >
            {run.status.replace('_', ' ')}
          </span>
        </button>
      ))}

      <BriefingModal runId={briefingRunId} onClose={() => setBriefingRunId(null)} />
    </div>
  )
}
