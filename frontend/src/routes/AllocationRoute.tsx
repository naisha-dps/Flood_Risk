import { useZones } from '@/hooks/useZones'
import { useAllocate } from '@/hooks/useAllocate'
import { AllocationForm } from '@/components/allocation/AllocationForm'
import { AllocationResults } from '@/components/allocation/AllocationResults'
import { ErrorState } from '@/components/ui/StateViews'
import { ListSkeleton, CardGridSkeleton } from '@/components/ui/Skeleton'
import { extractErrorMessage } from '@/lib/api'

export function AllocationRoute() {
  const { data, isLoading, isError, error, refetch } = useZones()
  const allocate = useAllocate()

  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        {isLoading && <ListSkeleton rows={5} />}
        {isError && <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />}

        {data && (
          <>
            <AllocationForm
              zones={data.features}
              isPending={allocate.isPending}
              onSubmit={(payload) => allocate.mutate(payload)}
            />

            {allocate.isPending && <CardGridSkeleton cards={3} />}
            {allocate.isError && (
              <ErrorState message={extractErrorMessage(allocate.error)} onRetry={() => allocate.mutate(allocate.variables!)} />
            )}
            {allocate.data && <AllocationResults result={allocate.data} zones={data.features} />}
          </>
        )}
      </div>
    </div>
  )
}
