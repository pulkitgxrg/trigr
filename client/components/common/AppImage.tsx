"use client"

import { Zap } from "lucide-react"
import { useState } from "react"
import type { AvailableApp } from "@/lib/types"

export default function AppImage({ app, size }: { app?: AvailableApp; size: number }) {
  const [failed, setFailed] = useState(false)

  if (!app?.image || failed) {
    return <Zap className="text-neutral-600" style={{ width: size * 0.8, height: size * 0.8 }} strokeWidth={1.75} />
  }

  return (
    <img
      src={app.image}
      alt=""
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      className="object-contain"
      style={{ width: size, height: size }}
    />
  )
}
