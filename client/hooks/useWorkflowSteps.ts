"use client"

import { useCallback, useMemo, useState } from "react"
import { autoPosition } from "@/lib/editor"
import type { AvailableApp, Point, StepType, WorkflowStep } from "@/lib/types"

const nextIndex = (steps: WorkflowStep[], type: StepType) => {
  if (type === "trigger") return 0
  return steps.length + (steps.some((s) => s.type === "trigger") ? 0 : 1)
}

export function useWorkflowSteps() {
  const [steps, setSteps] = useState<WorkflowStep[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const addStep = useCallback((app: AvailableApp, type: StepType, position?: Point) => {
    const id = `${type}-${Date.now()}`
    setSteps((prev) => {
      const base = type === "trigger" ? prev.filter((s) => s.type !== "trigger") : prev
      const step: WorkflowStep = { id, type, app, position: position ?? autoPosition(nextIndex(base, type)), metadata: {} }
      return type === "trigger" ? [step, ...base] : [...base, step]
    })
    setSelectedId(id)
  }, [])

  const removeStep = useCallback((id: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== id))
    setSelectedId((cur) => (cur === id ? null : cur))
  }, [])

  const moveStep = useCallback((id: string, position: Point) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, position } : s)))
  }, [])

  const updateMeta = useCallback((id: string, key: string, value: string) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, metadata: { ...s.metadata, [key]: value } } : s)))
  }, [])

  const arrange = useCallback(() => {
    setSteps((prev) => {
      const t = prev.find((s) => s.type === "trigger")
      const ordered = t ? [t, ...prev.filter((s) => s !== t)] : prev
      return ordered.map((s, i) => ({ ...s, position: autoPosition(t ? i : i + 1) }))
    })
  }, [])

  const replaceAll = useCallback((next: WorkflowStep[]) => {
    setSteps(next)
    setSelectedId(null)
  }, [])

  const clear = useCallback(() => {
    setSteps([])
    setSelectedId(null)
  }, [])

  const trigger = steps.find((s) => s.type === "trigger") ?? null
  const actionSteps = useMemo(() => steps.filter((s) => s.type === "action"), [steps])
  const chain = useMemo(() => (trigger ? [trigger, ...actionSteps] : actionSteps), [trigger, actionSteps])
  const selected = steps.find((s) => s.id === selectedId) ?? null

  return {
    steps,
    trigger,
    actionSteps,
    chain,
    selected,
    selectedId,
    setSelectedId,
    addStep,
    removeStep,
    moveStep,
    updateMeta,
    arrange,
    clear,
    replaceAll,
  }
}
