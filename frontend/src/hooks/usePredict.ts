import { useMutation } from '@tanstack/react-query'
import { runPrediction } from '@/lib/api'
import type { PredictRequest } from '@/types/api'

export function usePredict() {
  return useMutation({
    mutationFn: (payload: PredictRequest) => runPrediction(payload),
  })
}
