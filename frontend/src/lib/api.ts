import axios, { AxiosError } from 'axios'
import type {
  ZonesResponse,
  PredictRequest,
  PredictResponse,
  AllocateRequest,
  AllocateResponse,
  AgentRunRequest,
  AgentRunResponse,
  AgentRunsResponse,
  AgentBriefingResponse,
  ChatRequest,
  ChatResponse,
} from '@/types/api'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
})

/** Normalizes FastAPI's `{ detail: string }` error body into a readable message. */
export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ detail?: string }>
    if (err.response?.data?.detail) return err.response.data.detail
    if (err.code === 'ECONNABORTED') return 'Request timed out. The backend may be slow or unreachable.'
    if (!err.response) return 'Cannot reach the backend API. Is it running?'
    return `Request failed (${err.response.status})`
  }
  if (error instanceof Error) return error.message
  return 'Unknown error'
}

// ---------- Zones ----------

export async function fetchZones(): Promise<ZonesResponse> {
  const { data } = await apiClient.get<ZonesResponse>('/api/v1/zones/')
  return data
}

// ---------- Predict ----------

export async function runPrediction(payload: PredictRequest): Promise<PredictResponse> {
  const { data } = await apiClient.post<PredictResponse>('/api/v1/predict/', payload)
  return data
}

// ---------- Allocate ----------

export async function runAllocation(payload: AllocateRequest): Promise<AllocateResponse> {
  const { data } = await apiClient.post<AllocateResponse>('/api/v1/allocate/', payload)
  return data
}

// ---------- Agent ----------

export async function runAgentOrchestration(payload: AgentRunRequest): Promise<AgentRunResponse> {
  const { data } = await apiClient.post<AgentRunResponse>('/api/v1/agent/run', payload)
  return data
}

export async function fetchAgentRuns(): Promise<AgentRunsResponse> {
  const { data } = await apiClient.get<AgentRunsResponse>('/api/v1/agent/runs')
  return data
}

export async function approveAgentPlan(runId: string): Promise<AgentRunResponse> {
  const { data } = await apiClient.post<AgentRunResponse>(`/api/v1/agent/approve/${encodeURIComponent(runId)}`)
  return data
}

export async function fetchAgentBriefing(runId: string): Promise<AgentBriefingResponse> {
  const { data } = await apiClient.get<AgentBriefingResponse>(`/api/v1/agent/briefing/${encodeURIComponent(runId)}`)
  return data
}

// ---------- Chat ----------

export async function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  const { data } = await apiClient.post<ChatResponse>('/api/v1/chat/', payload)
  return data
}
