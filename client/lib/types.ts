export type StepType = "trigger" | "action"

export interface Point {
  x: number
  y: number
}

export interface AvailableApp {
  id: string
  name: string
  image: string
}

export interface WorkflowStep {
  id: string
  type: StepType
  app: AvailableApp
  position: Point
  metadata: Record<string, string>
}

export interface StepField {
  key: string
  label: string
  type: "text" | "email" | "number" | "textarea" | "password" | "url" | "select"
  placeholder: string
  hint?: string
  secret?: boolean
  options?: string[]
  monospace?: boolean
}

export interface Zap {
  id: string
  name?: string | null
  userId: number
  trigger?: { id: string; metadata?: Record<string, string>; type?: AvailableApp } | null
  actions: { id: string; sortingOrder?: number; metadata?: Record<string, string>; type?: AvailableApp }[]
}

export type RunStatus = "queued" | "running" | "success" | "failed" | "stopped" | "unknown"
export type StepStatus = "success" | "failed" | "stopped" | "skipped"

export interface RunStep {
  id: string
  stage: number
  actionName: string
  status: StepStatus
  message: string | null
  durationMs: number
  createdAt: string
}

export interface WorkflowRun {
  id: string
  status: RunStatus
  createdAt: string
  finishedAt: string | null
  metadata: unknown
  steps: RunStep[]
}
