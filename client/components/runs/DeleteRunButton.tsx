"use client"

import { useState } from "react"
import toast from "react-hot-toast"
import { Trash2 } from "lucide-react"
import ConfirmDialog from "@/components/common/ConfirmDialog"
import { PillButton } from "@/components/common/Pill"

export default function DeleteRunButton({ onDelete }: { onDelete: () => Promise<string | null> }) {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const confirm = async () => {
    setDeleting(true)
    const failure = await onDelete()
    setDeleting(false)
    if (failure) {
      toast.error(failure)
      return
    }
    setOpen(false)
    toast.success("Run deleted")
  }

  return (
    <>
      <PillButton variant="muted" size="sm" onClick={() => setOpen(true)} className="hover:bg-red-50 hover:text-red-600">
        <Trash2 className="h-3.5 w-3.5" /> Delete run
      </PillButton>
      <ConfirmDialog
        open={open}
        title="Delete this run?"
        description="Its steps and the data it received will be removed permanently. This can't be undone."
        confirmLabel="Delete run"
        busyLabel="Deleting…"
        busy={deleting}
        onConfirm={confirm}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
