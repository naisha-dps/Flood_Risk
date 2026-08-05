import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { useApproveAgentPlan } from '@/hooks/useAgent'
import { ErrorState } from '@/components/ui/StateViews'
import { extractErrorMessage } from '@/lib/api'
import type { AgentRunResponse } from '@/types/api'

const CONFIRM_HOLD_MS = 1400

export function ApproveRejectBar({
  runId,
  onApproved,
}: {
  runId: string
  onApproved: (updated: AgentRunResponse) => void
}) {
  const approve = useApproveAgentPlan()
  const [rejected, setRejected] = useState(false)
  const [justApproved, setJustApproved] = useState<AgentRunResponse | null>(null)

  useEffect(() => {
    if (!justApproved) return
    const timer = window.setTimeout(() => onApproved(justApproved), CONFIRM_HOLD_MS)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [justApproved])

  if (rejected) {
    return (
      <div className="rounded-lg border border-base-500/40 bg-base-800/60 px-4 py-3 text-sm text-base-300">
        Plan rejected locally. No deployment or alert was dispatched.
      </div>
    )
  }

  if (justApproved) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel flex flex-col items-center gap-3 rounded-lg border border-[#22c55e]/40 p-6 text-center"
      >
        <div className="relative flex h-16 w-16 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full bg-[#22c55e]/25"
            initial={{ scale: 0.6, opacity: 0.9 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <svg width={56} height={56} viewBox="0 0 56 56" aria-hidden="true">
            <motion.circle
              cx={28}
              cy={28}
              r={24}
              fill="none"
              stroke="#22c55e"
              strokeWidth={2.5}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
            <motion.path
              d="M17 29 L24 36 L39 20"
              fill="none"
              stroke="#22c55e"
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35, delay: 0.35, ease: 'easeOut' }}
            />
          </svg>
        </div>
        <p className="text-sm font-semibold text-[#22c55e]">Plan approved & executed</p>
        <p className="text-xs text-base-400">{justApproved.coordinator_summary}</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel flex flex-col gap-3 rounded-lg border border-accent-500/30 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <p className="text-sm font-medium text-base-100">Awaiting human approval</p>
        <p className="text-xs text-base-400">Review the proposed plan above, then approve to execute or reject to discard it.</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => setRejected(true)}
          className="flex min-h-[44px] items-center gap-1.5 rounded-md border border-base-500/50 px-4 text-sm font-medium text-base-300 transition-colors hover:bg-base-700/60"
        >
          <XCircle size={16} aria-hidden="true" />
          Reject
        </button>
        <button
          onClick={() => approve.mutate(runId, { onSuccess: setJustApproved })}
          disabled={approve.isPending}
          className="flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#22c55e] px-4 text-sm font-semibold text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {approve.isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <CheckCircle2 size={16} aria-hidden="true" />}
          Approve & Execute
        </button>
      </div>
      {approve.isError && (
        <div className="sm:col-span-2 sm:w-full">
          <ErrorState message={extractErrorMessage(approve.error)} onRetry={() => approve.mutate(runId, { onSuccess: setJustApproved })} />
        </div>
      )}
    </motion.div>
  )
}
