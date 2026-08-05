import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, X } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useChat } from '@/hooks/useChat'
import { extractErrorMessage } from '@/lib/api'
import { ChatMessage, type ChatMessageData } from '@/components/chat/ChatMessage'
import { ChatShimmer } from '@/components/chat/ChatShimmer'
import { SuggestedPrompts } from '@/components/chat/SuggestedPrompts'
import { AssistantAvatar } from '@/components/chat/AssistantAvatar'
import { generateFollowUps } from '@/lib/followUps'

export function ChatPanel() {
  const chatOpen = useAppStore((s) => s.chatOpen)
  const setChatOpen = useAppStore((s) => s.setChatOpen)
  const [messages, setMessages] = useState<ChatMessageData[]>([])
  const [input, setInput] = useState('')
  const [errorText, setErrorText] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const chat = useChat()

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, chat.isPending])

  const sendQuery = (query: string) => {
    if (!query.trim() || chat.isPending) return

    setErrorText(null)
    const userMsg: ChatMessageData = { id: crypto.randomUUID(), role: 'user', content: query }
    setMessages((prev) => [...prev, userMsg])
    setInput('')

    chat.mutate(query, {
      onSuccess: (data) => {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: data.answer,
            sourcesUsed: data.sources_used,
            degraded: data.status.includes('no-llm fallback'),
            followUps: generateFollowUps(query, data.answer),
          },
        ])
      },
      onError: (err) => setErrorText(extractErrorMessage(err)),
    })
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    sendQuery(input)
  }

  return (
    <AnimatePresence>
      {chatOpen && (
        <motion.aside
          initial={{ x: 400, opacity: 0, scale: 0.96 }}
          animate={{ x: 0, opacity: 1, scale: 1 }}
          exit={{ x: 400, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          className="glass-panel fixed bottom-4 right-4 top-20 z-40 flex w-[min(94vw,380px)] flex-col overflow-hidden rounded-xl"
          role="complementary"
          aria-label="Sahayak assistant chat"
        >
          <div className="chat-ambient" />

          <div className="relative z-10 flex items-center justify-between gap-2 border-b border-base-600/50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <AssistantAvatar size={26} />
              <div className="leading-tight">
                <h2 className="text-sm font-semibold text-base-100">Sahayak</h2>
                <p className="text-[10px] text-base-500">Disaster response assistant</p>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              aria-label="Close assistant chat panel"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-base-400 transition-colors hover:bg-base-700/60 hover:text-base-100"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div ref={scrollRef} className="scrollbar-thin relative z-10 flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.length === 0 && <SuggestedPrompts onSelect={sendQuery} />}
            {messages.map((m, i) => (
              <ChatMessage
                key={m.id}
                message={m}
                animate={i === messages.length - 1 && m.role === 'assistant'}
                onSelectFollowUp={sendQuery}
              />
            ))}
            {chat.isPending && <ChatShimmer />}
            {errorText && (
              <div className="rounded-md border border-[#ef4444]/40 bg-[#ef4444]/10 px-3 py-2 text-xs text-[#ef4444]" role="alert">
                {errorText}
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="relative z-10 flex items-center gap-2 border-t border-base-600/50 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Sahayak…"
              aria-label="Chat message"
              className="min-h-[44px] flex-1 rounded-md border border-base-600/60 bg-base-800/60 px-3 text-sm text-base-100 outline-none focus:border-accent-500"
            />
            <button
              type="submit"
              disabled={chat.isPending || !input.trim()}
              aria-label="Send message"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md bg-accent-500 text-base-950 transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
