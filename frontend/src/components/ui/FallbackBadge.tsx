import { ShieldAlert } from 'lucide-react'

export function FallbackBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#f97316]/40 bg-[#f97316]/15 px-2 py-0.5 text-[10px] font-medium text-[#f97316]">
      <ShieldAlert size={11} aria-hidden="true" />
      Fallback mode
    </span>
  )
}
