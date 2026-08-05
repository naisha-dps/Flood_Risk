import { AgentNode } from '@/components/agent/AgentNode'
import { AgentConnector } from '@/components/agent/AgentConnector'
import type { ExecutionStep } from '@/types/api'

export function AgentPipeline({ steps, soundEnabled = false }: { steps: ExecutionStep[]; soundEnabled?: boolean }) {
  return (
    <div className="flex flex-col items-stretch gap-2 overflow-x-auto pb-2 md:flex-row md:items-start md:gap-3">
      {steps.map((step, i) => (
        <div key={`${step.agent}-${i}`} className="flex flex-col items-center gap-2 md:flex-row">
          <AgentNode step={step} index={i} soundEnabled={soundEnabled} />
          {i < steps.length - 1 && <AgentConnector index={i} />}
        </div>
      ))}
    </div>
  )
}
