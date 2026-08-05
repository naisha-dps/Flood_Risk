export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

export function MapSkeleton() {
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-16 w-40 flex-1" />
        <Skeleton className="h-16 w-40 flex-1" />
        <Skeleton className="h-16 w-40 flex-1" />
        <Skeleton className="h-16 w-40 flex-1" />
      </div>
      <Skeleton className="flex-1 rounded-xl" />
    </div>
  )
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  )
}

export function CardGridSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: cards }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  )
}

/** Gauge + SHAP-chart shaped placeholder for a pending prediction result. */
export function PredictionShimmer() {
  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <Skeleton className="h-[176px] w-[176px] rounded-full" />
      <div className="w-full space-y-2">
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-6 w-3/5" />
      </div>
    </div>
  )
}

/** Four node-shaped placeholders mimicking the agent pipeline layout. */
export function PipelineShimmer() {
  return (
    <div className="flex flex-col gap-2 md:flex-row">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-48 w-full rounded-xl md:w-[300px]" />
      ))}
    </div>
  )
}
