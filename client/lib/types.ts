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
  name?: string
  userId: number
  trigger?: { id: string; metadata?: Record<string, string>; type?: AvailableApp } | null
  actions: { id: string; sortingOrder?: number; metadata?: Record<string, string>; type?: AvailableApp }[]
}
