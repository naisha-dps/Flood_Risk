import { useQuery } from '@tanstack/react-query'
import { fetchZones } from '@/lib/api'

export function useZones() {
  return useQuery({
    queryKey: ['zones'],
    queryFn: fetchZones,
    staleTime: 60_000,
  })
}
