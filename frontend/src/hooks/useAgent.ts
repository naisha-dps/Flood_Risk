import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { approveAgentPlan, fetchAgentBriefing, fetchAgentRuns, runAgentOrchestration } from '@/lib/api'
import type { AgentRunRequest } from '@/types/api'

export function useAgentRun() {
  return useMutation({
    mutationFn: (payload: AgentRunRequest) => runAgentOrchestration(payload),
  })
}

export function useAgentRuns(enabled: boolean) {
  return useQuery({
    queryKey: ['agent-runs'],
    queryFn: fetchAgentRuns,
    enabled,
    staleTime: 10_000,
  })
}

export function useApproveAgentPlan() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (runId: string) => approveAgentPlan(runId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-runs'] })
    },
  })
}

export function useAgentBriefing(runId: string | null) {
  return useQuery({
    queryKey: ['agent-briefing', runId],
    queryFn: () => fetchAgentBriefing(runId as string),
    enabled: runId !== null,
    staleTime: Infinity,
  })
}
