import { useMutation } from '@tanstack/react-query'
import { runAllocation } from '@/lib/api'
import type { AllocateRequest } from '@/types/api'

export function useAllocate() {
  return useMutation({
    mutationFn: (payload: AllocateRequest) => runAllocation(payload),
  })
}
