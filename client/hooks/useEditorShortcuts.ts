"use client"

import { useEffect } from "react"

export function useEditorShortcuts({
  selectedId,
  onDelete,
  onDeselect,
}: {
  selectedId: string | null
  onDelete: (id: string) => void
  onDeselect: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea")) return
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) onDelete(selectedId)
      if (e.key === "Escape") onDeselect()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedId, onDelete, onDeselect])
}
