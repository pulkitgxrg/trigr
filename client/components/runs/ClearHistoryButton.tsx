"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { Trash2 } from "lucide-react"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import { PillButton } from "@/components/common/Pill"

type ClearResult = { deleted: number; active: number } | { error: string }

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

export default function ClearHistoryButton({
  disabled,
  onClear,
}: {
  disabled: boolean
  onClear: () => Promise<ClearResult>
}) {
  const [open, setOpen] = useState(false)
  const [clearing, setClearing] = useState(false)

  const confirm = async () => {
    setClearing(true)
    const result = await onClear()
    setClearing(false)
    if ("error" in result) {
      toast.error(result.error)
      return
    }
    setOpen(false)
    toast.success(
      result.active > 0
        ? `Deleted ${plural(result.deleted, "run")}. ${plural(result.active, "run")} still in progress kept.`
        : `Deleted ${plural(result.deleted, "run")}`,
    )
  }

  return (
    <>
      <PillButton
        variant="light"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-3.5 w-3.5" /> Clear history
      </PillButton>
      <ConfirmDialog
        open={open}
        title="Clear run history?"
        description="Every finished run of this workflow, including older ones not shown here, will be removed permanently. Runs still in progress are kept. This can't be undone."
        confirmLabel="Clear history"
        busyLabel="Clearing…"
        busy={clearing}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
