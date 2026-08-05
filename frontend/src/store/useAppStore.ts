import { create } from 'zustand'
import type { PredictResponse } from '@/types/api'

interface AppState {
  activeDistrict: string | null
  setActiveDistrict: (district: string | null) => void

  latestPrediction: PredictResponse | null
  setLatestPrediction: (prediction: PredictResponse | null) => void

  chatOpen: boolean
  toggleChat: () => void
  setChatOpen: (open: boolean) => void

  activeAgentRunId: string | null
  setActiveAgentRunId: (runId: string | null) => void

  // Rainfall inputs for the currently open district panel -- shared so other
  // dashboard elements (e.g. the rain overlay) can react to real input data.
  districtInputs: { jjas: number; annual: number }
  setDistrictInputs: (inputs: { jjas: number; annual: number }) => void

  // Screen-space point of the map click that opened the district panel, used to
  // animate the panel in from where the user actually clicked.
  mapClickOrigin: { x: number; y: number } | null
  setMapClickOrigin: (point: { x: number; y: number } | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeDistrict: null,
  setActiveDistrict: (district) => set({ activeDistrict: district }),

  latestPrediction: null,
  setLatestPrediction: (prediction) => set({ latestPrediction: prediction }),

  chatOpen: false,
  toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
  setChatOpen: (open) => set({ chatOpen: open }),

  activeAgentRunId: null,
  setActiveAgentRunId: (runId) => set({ activeAgentRunId: runId }),

  districtInputs: { jjas: 2200, annual: 3200 },
  setDistrictInputs: (inputs) => set({ districtInputs: inputs }),

  mapClickOrigin: null,
  setMapClickOrigin: (point) => set({ mapClickOrigin: point }),
}))
