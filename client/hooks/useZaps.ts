"use client"

import axios from "axios"
import { useCallback, useEffect, useState } from "react"
import { API, SERVER_URL } from "@/lib/constants"
import { deleteWorkflow } from "@/lib/workflows"
import { authHeaders } from "@/lib/auth"
import type { Zap } from "@/lib/types"

export function useZaps() {
  const [zaps, setZaps] = useState<Zap[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    axios
      .get(`${SERVER_URL}${API.zaps}`, { headers: authHeaders(), withCredentials: true })
      .then((res) => setZaps(res.data.zaps || []))
      .catch((err) => {
        setZaps([])
        setError(
          err.response?.status === 401
            ? "Your session expired. Sign in again to see your workflows."
            : "Couldn't reach the server."
        )
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  const remove = useCallback(async (id: string) => {
    const failure = await deleteWorkflow(id)
    if (!failure) setZaps((prev) => prev.filter((z) => z.id !== id))
    return failure
  }, [])

  return { zaps, loading, error, reload: load, remove }
}
