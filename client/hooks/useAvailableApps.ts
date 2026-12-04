"use client"

import { useEffect, useState } from "react"
import { API, SERVER_URL } from "@/lib/constants"
import type { AvailableApp } from "@/lib/types"

async function fetchList(path: string, key: string) {
  try {
    const res = await fetch(`${SERVER_URL}${path}`)
    const data = await res.json()
    return (data[key] || []) as AvailableApp[]
  } catch {
    return []
  }
}

export function useAvailableApps() {
  const [triggers, setTriggers] = useState<AvailableApp[]>([])
  const [actions, setActions] = useState<AvailableApp[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetchList(API.availableTriggers, "availableTriggers"),
      fetchList(API.availableActions, "availableActions"),
    ]).then(([t, a]) => {
      setTriggers(t)
      setActions(a)
      setLoading(false)
    })
  }, [])

  return { triggers, actions, loading }
}
