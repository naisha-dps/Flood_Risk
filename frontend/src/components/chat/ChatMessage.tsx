import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { BookOpen, Sparkles, Copy, Check } from 'lucide-react'
import { TypewriterText } from '@/components/ui/TypewriterText'
import { AssistantAvatar } from '@/components/chat/AssistantAvatar'
import { FollowUpChips } from '@/components/chat/FollowUpChips'

export interface ChatMessageData {
  id: string
  role: 'user' | 'assistant'
  content: string
  sourcesUsed?: string[]
  degraded?: boolean
  followUps?: string[]
}

function GroundedBadge({ grounded }: { grounded: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
        grounded
          ? 'border-accent-500/40 bg-accent-500/10 text-accent-500'
          : 'border-base-500/40 bg-base-700/40 text-base-400'
      }`}
    >
      {grounded ? <BookOpen size={10} aria-hidden="true" /> : <Sparkles size={10} aria-hidden="true" />}
      {grounded ? 'Source-grounded' : 'General knowledge'}
    </span>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1500)
      }}
      aria-label="Copy answer"
      className="flex h-6 w-6 items-center justify-center rounded text-base-500 opacity-0 transition-opacity duration-150 hover:text-base-200 group-hover:opacity-100"
    >
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
    </button>
  )
}

export function ChatMessage({
  message,
  animate,
  onSelectFollowUp,
}: {
  message: ChatMessageData
  animate: boolean
  onSelectFollowUp?: (prompt: string) => void
}) {
  const [typing, setTyping] = useState(animate)

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-accent-500/15 px-3.5 py-2 text-sm text-base-100 shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
          {message.content}
        </div>
      </div>
    )
  }

  const grounded = Boolean(message.sourcesUsed && message.sourcesUsed.length > 0)

  return (
    <div className="flex items-start gap-2">
      <div className="mt-0.5 shrink-0">
        <AssistantAvatar size={22} />
      </div>
      <div className="group max-w-[88%] space-y-2 rounded-2xl rounded-tl-sm border border-base-600/50 bg-base-800/70 px-3.5 py-2.5 text-sm text-base-200 shadow-[0_4px_18px_rgba(0,0,0,0.3)]">
        {message.degraded && (
          <div className="flex items-start gap-1.5 rounded-md bg-[#eab308]/10 px-2 py-1.5 text-[11px] text-[#eab308]">
            Answering from retrieved documents (AI synthesis unavailable)
          </div>
        )}

        <div className="flex items-start justify-between gap-2">
          <GroundedBadge grounded={grounded} />
          <CopyButton text={message.content} />
        </div>

        <div className="prose-briefing leading-relaxed">
          {typing ? (
            <TypewriterText text={message.content} speedMsPerChar={10} onDone={() => setTyping(false)} />
          ) : (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          )}
        </div>

        {message.sourcesUsed && message.sourcesUsed.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {message.sourcesUsed.map((source, i) => (
              <div
                key={i}
                className="flex items-start gap-1.5 rounded-md border border-base-600/40 bg-base-900/50 px-2 py-1.5 text-[11px] text-base-400"
              >
                <BookOpen size={11} className="mt-0.5 shrink-0" aria-hidden="true" />
                <span className="line-clamp-2">{source}</span>
              </div>
            ))}
          </div>
        )}

        {!typing && message.followUps && onSelectFollowUp && (
          <FollowUpChips prompts={message.followUps} onSelect={onSelectFollowUp} />
        )}
      </div>
    </div>
  )
}
