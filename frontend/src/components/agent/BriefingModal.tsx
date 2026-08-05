import ReactMarkdown from 'react-markdown'
import { Modal } from '@/components/ui/Modal'
import { LoadingState, ErrorState } from '@/components/ui/StateViews'
import { extractErrorMessage } from '@/lib/api'
import { useAgentBriefing } from '@/hooks/useAgent'

export function BriefingModal({ runId, onClose }: { runId: string | null; onClose: () => void }) {
  const briefing = useAgentBriefing(runId)

  return (
    <Modal open={runId !== null} onClose={onClose} title="Executive Briefing">
      {briefing.isLoading && <LoadingState label="Generating briefing…" />}
      {briefing.isError && <ErrorState message={extractErrorMessage(briefing.error)} />}
      {briefing.data && (
        <div className="prose-briefing text-sm leading-relaxed text-base-200">
          <ReactMarkdown>{briefing.data.briefing_markdown}</ReactMarkdown>
        </div>
      )}
    </Modal>
  )
}
