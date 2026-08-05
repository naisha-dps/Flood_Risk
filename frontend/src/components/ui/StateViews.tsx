import { motion } from 'framer-motion'
import { AlertOctagon, Loader2, Inbox } from 'lucide-react'

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-base-300" role="status" aria-live="polite">
      <Loader2 size={28} className="animate-spin text-accent-500" aria-hidden="true" />
      <span className="mono-data text-sm">{label}</span>
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-[#ef4444]/40 bg-[#ef4444]/10 px-6 py-10 text-center"
      role="alert"
    >
      <AlertOctagon size={28} className="text-[#ef4444]" aria-hidden="true" />
      <p className="max-w-sm text-sm text-base-100">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 min-h-[44px] rounded-md border border-[#ef4444]/50 px-4 py-2 text-sm font-medium text-[#ef4444] transition-colors hover:bg-[#ef4444]/15"
        >
          Retry
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-base-400">
      <Inbox size={26} aria-hidden="true" />
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
