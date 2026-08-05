import { Skeleton } from '@/components/ui/Skeleton'

export function ChatShimmer() {
  return (
    <div className="flex justify-start">
      <div className="w-[85%] space-y-2 rounded-2xl rounded-bl-sm border border-base-600/50 bg-base-800/70 px-3.5 py-3">
        <Skeleton className="h-3 w-4/5" />
        <Skeleton className="h-3 w-3/5" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  )
}
