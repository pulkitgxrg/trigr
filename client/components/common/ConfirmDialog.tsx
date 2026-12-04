"use client"

import { useEffect, useRef } from "react"
import { Loader2, Trash2 } from "lucide-react"

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  busyLabel,
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  description: React.ReactNode
  confirmLabel: string
  busyLabel: string
  busy?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const requestClose = () => {
    if (!busy) onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        requestClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[400px] rounded-[28px] bg-white p-0 text-neutral-900 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.35)] backdrop:bg-neutral-950/40 backdrop:backdrop-blur-[2px] open:animate-[dialog-in_160ms_ease-out]"
    >
      <div className="p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 className="h-[18px] w-[18px]" />
        </span>
        <h2 id="confirm-dialog-title" className="mt-4 text-[17px] font-medium tracking-tight text-neutral-950">
          {title}
        </h2>
        <div className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-500">{description}</div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={requestClose}
            disabled={busy}
            className="h-10 rounded-full bg-neutral-100 px-4 text-[13px] font-medium text-neutral-800 transition-colors hover:bg-neutral-200 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            autoFocus
            className="flex h-10 items-center gap-2 rounded-full bg-red-600 px-4 text-[13px] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-70"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  )
}
