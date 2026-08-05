// Types mirror the real FastAPI response shapes verified against backend source
// (app/routers/*.py) -- not guessed. Keep in sync with the backend if it changes.

// ---------- Zones ----------

export interface ZoneFeatureProperties {
  zone_id: string
  population: number
  current_risk: number // 0-1
  rainfall_index: number // 0-1, normalized rainfall-risk proxy (one of risk_score's real inputs)
}

export interface ZoneFeature {
  type: 'Feature'
  properties: ZoneFeatureProperties
  geometry: {
    type: 'Polygon'
    coordinates: number[][][]
  }
}

export interface ZonesResponse {
  type: 'FeatureCollection'
  features: ZoneFeature[]
}

// ---------- Predict ----------

export interface PredictRequest {
  district_name: string
  final_jjas: number
  final_annual: number
}

export interface PredictResponse {
  status: string
  database_id: number
  district: string
  prediction_result: {
    risk_score_probability: number
    risk_class: 0 | 1
    // order: [final_jjas, final_annual, district_jjas_mean]
    shap_contributions: [number, number, number]
    message: string
  }
}

// ---------- Allocate ----------

export interface AllocateZoneInput {
  zone_id: string
  risk_score: number
  population: number
  distance_km: number
}

export interface AllocateRequest {
  active_zones: AllocateZoneInput[]
  constraint_mode?: string
  available_shelters?: number
  available_boats?: number
}

export interface DeploymentMatrixRow {
  zone_id: string
  priority_rank: number
  allocated_shelters: number
  allocated_boats: number
  unmet_shelter_need: number
  unmet_boat_need: number
}

export interface AllocateResponse {
  status: string
  constraint_mode: string
  remaining_inventory: {
    shelters: number
    boats: number
  }
  deployment_matrix: DeploymentMatrixRow[]
}

// ---------- Agent ----------

export interface AgentRunRequest {
  district_name: string
  final_jjas: number
  final_annual: number
  population?: number
  distance_km?: number
  language?: string
}

export interface RiskAssessmentStep {
  agent: 'Risk Assessment Agent'
  action: string
  reasoning: string
  district: string
  risk_class: 0 | 1
  risk_score: number
  used_ml_model: boolean
  historical_context?: {
    source: string
    district: string
    retrieved_context: string
  }
}

export interface CoordinatorStep {
  agent: 'Coordinator Router Agent'
  action: string
  reasoning: string
  run_logistics: boolean
  run_comms: boolean
}

export interface LogisticsStep {
  agent: 'Resource Logistics Agent'
  action: string
  reasoning: string
  priority_score: number
  allocation: { shelters: number; boats: number }
  shortfall: { shelters: number; boats: number }
  has_shortfall: boolean
  visualization: string | null // data:image/png;base64,...
}

export interface CommsStep {
  agent: 'Comms & Alerting Agent'
  action: string
  reasoning: string
  alert_level: 'CRITICAL' | 'WARNING'
  generated_message: string
}

export type ExecutionStep = RiskAssessmentStep | CoordinatorStep | LogisticsStep | CommsStep

export interface AgentRunResponse {
  run_id?: string // absent when the coordinator routed nothing to run
  status: 'pending_approval' | 'completed' | 'executed' | string
  district?: string
  coordinator_summary: string
  execution_chain: ExecutionStep[]
}

export interface AgentRunLogEntry {
  id: number
  run_id: string
  district: string
  status: string
  coordinator_summary: string
  execution_chain: ExecutionStep[]
  created_at: string
}

export interface AgentRunsResponse {
  runs: AgentRunLogEntry[]
}

export interface AgentBriefingResponse {
  run_id: string
  district: string
  status: string
  briefing_markdown: string
}

// ---------- Chat ----------

export interface ChatRequest {
  query: string
}

export interface ChatResponse {
  status: string // "success" | "success (no-llm fallback)" | "success (fallback)"
  answer: string
  sources_used: string[]
  agent_action: string
}

// ---------- Shared API error shape ----------

export interface ApiErrorDetail {
  detail: string
}
