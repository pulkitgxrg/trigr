"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { clearRuns, deleteRun, fetchRunsPage, isActive } from "@/lib/runs"
import type { WorkflowRun, Zap } from "@/lib/types"

const ACTIVE_POLL_MS = 3000
const IDLE_POLL_MS = 15000

export function useRuns(workflowId: string) {
  const [zap, setZap] = useState<Zap | null>(null)
  const [runs, setRuns] = useState<WorkflowRun[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inFlight = useRef(false)

  const load = useCallback(async () => {
    if (inFlight.current) return
    inFlight.current = true
    setRefreshing(true)
    const result = await fetchRunsPage(workflowId)
    inFlight.current = false
    setRefreshing(false)
    setLoading(false)
    if ("error" in result) {
      setError(result.error)
      return
    }
    setError(null)
    setZap(result.zap)
    setRuns(result.runs)
  }, [workflowId])

  useEffect(() => {
    load()
  }, [load])

  const hasActive = runs.some((r) => isActive(r.status))

  const removeRun = useCallback(
    async (runId: string) => {
      const failure = await deleteRun(workflowId, runId)
      if (!failure) setRuns((current) => current.filter((r) => r.id !== runId))
      return failure
    },
    [workflowId],
  )

  const clearHistory = useCallback(async () => {
    const result = await clearRuns(workflowId)
    if (!("error" in result)) setRuns((current) => current.filter((r) => isActive(r.status)))
    return result
  }, [workflowId])

  useEffect(() => {
    if (error) return
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load()
    }, hasActive ? ACTIVE_POLL_MS : IDLE_POLL_MS)
    return () => clearInterval(timer)
  }, [load, hasActive, error])

  return { zap, runs, loading, refreshing, error, reload: load, removeRun, clearHistory }
}
