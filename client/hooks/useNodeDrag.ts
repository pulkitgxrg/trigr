"use client"

import { useRef, type PointerEvent as ReactPointerEvent } from "react"
import { CANVAS_H, CANVAS_W, DRAG_THRESHOLD, NODE_SIZE } from "@/lib/editor"
import { clamp } from "@/lib/format"
import type { Point, WorkflowStep } from "@/lib/types"

interface DragState {
  id: string
  startX: number
  startY: number
  origin: Point
  moved: boolean
}

export function useNodeDrag({
  zoom,
  onMove,
  onSelect,
}: {
  zoom: number
  onMove: (id: string, position: Point) => void
  onSelect: (id: string) => void
}) {
  const drag = useRef<DragState | null>(null)

  const onPointerDown = (e: ReactPointerEvent, step: WorkflowStep) => {
    if ((e.target as HTMLElement).closest("button")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: step.id, startX: e.clientX, startY: e.clientY, origin: step.position, moved: false }
  }

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.startX) / zoom
    const dy = (e.clientY - d.startY) / zoom
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    d.moved = true
    onMove(d.id, {
      x: clamp(d.origin.x + dx, 0, CANVAS_W - NODE_SIZE),
      y: clamp(d.origin.y + dy, 0, CANVAS_H - NODE_SIZE),
    })
  }

  const onPointerUp = (step: WorkflowStep) => {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) onSelect(step.id)
  }

  return { onPointerDown, onPointerMove, onPointerUp }
}
