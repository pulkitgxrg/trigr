import axios from "axios"
import { API, SERVER_URL } from "./constants"
import { authHeaders } from "./auth"
import type { RunStatus, WorkflowRun, Zap } from "./types"

const request = () => ({ headers: authHeaders(), withCredentials: true })

const errorMessage = (err: unknown, fallback: string) => {
  const e = err as { response?: { status?: number; data?: { error?: string } } }
  if (e.response?.status === 401) return "Your session expired. Sign in again."
  return e.response?.data?.error || fallback
}

export async function fetchRunsPage(workflowId: string): Promise<{ zap: Zap; runs: WorkflowRun[] } | { error: string }> {
  try {
    const [zapRes, runsRes] = await Promise.all([
      axios.get(`${SERVER_URL}${API.zaps}/${workflowId}`, request()),
      axios.get(`${SERVER_URL}${API.zaps}/${workflowId}/runs`, request()),
    ])
    const zap = zapRes.data.zap as Zap | null
    if (!zap) return { error: "This workflow doesn't exist or isn't yours." }
    return { zap, runs: runsRes.data.runs as WorkflowRun[] }
  } catch (err) {
    return { error: errorMessage(err, "Couldn't load the run history.") }
  }
}

export async function deleteRun(workflowId: string, runId: string) {
  try {
    await axios.delete(`${SERVER_URL}${API.zaps}/${workflowId}/runs/${runId}`, request())
    return null
  } catch (err) {
    return errorMessage(err, "Couldn't delete the run.")
  }
}

export async function clearRuns(workflowId: string): Promise<{ deleted: number; active: number } | { error: string }> {
  try {
    const res = await axios.delete(`${SERVER_URL}${API.zaps}/${workflowId}/runs`, request())
    return { deleted: res.data.deleted, active: res.data.active }
  } catch (err) {
    return { error: errorMessage(err, "Couldn't clear the run history.") }
  }
}

export const isActive = (status: RunStatus) => status === "queued" || status === "running"

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
]

export function timeAgo(iso: string, now = Date.now()) {
  const diff = new Date(iso).getTime() - now
  if (Math.abs(diff) < 45_000) return "just now"
  for (const [unit, ms] of UNITS) {
    if (Math.abs(diff) >= ms) return relative.format(Math.round(diff / ms), unit)
  }
  return "just now"
}

export const fullDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "medium" })

export function formatDuration(ms: number) {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))} ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)} s`
  return `${Math.floor(ms / 60_000)}m ${Math.round((ms % 60_000) / 1000)}s`
}

export const runDuration = (run: WorkflowRun) =>
  run.finishedAt ? new Date(run.finishedAt).getTime() - new Date(run.createdAt).getTime() : null

export type DisplayStatus = RunStatus | "skipped" | "pending"

export type StepRow = {
  key: string
  name: string
  status: DisplayStatus
  message: string | null
  durationMs: number | null
}

export function stepRows(run: WorkflowRun, zap: Zap): StepRow[] {
  const actions = [...zap.actions].sort((a, b) => (a.sortingOrder ?? 0) - (b.sortingOrder ?? 0))
  const byStage = new Map(run.steps.map((s) => [s.stage, s]))
  const stages = [...new Set([...actions.map((a) => a.sortingOrder ?? 0), ...run.steps.map((s) => s.stage)])].sort(
    (a, b) => a - b,
  )
  const firstMissing = stages.find((stage) => !byStage.has(stage))

  return stages.map((stage) => {
    const step = byStage.get(stage)
    if (step) {
      return { key: step.id, name: step.actionName, status: step.status, message: step.message, durationMs: step.durationMs }
    }
    const action = actions.find((a) => (a.sortingOrder ?? 0) === stage)
    const status: DisplayStatus =
      run.status === "running" && stage === firstMissing ? "running" : isActive(run.status) ? "pending" : "unknown"
    return { key: `pending-${stage}`, name: action?.type?.name ?? "Step", status, message: null, durationMs: null }
  })
}

export function payloadText(value: unknown) {
  try {
    return JSON.stringify(value ?? {}, null, 2)
  } catch {
    return String(value)
  }
}
