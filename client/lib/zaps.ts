import { HOOKS_URL } from "./constants"
import { prettyName } from "./format"
import type { Zap } from "./types"

export const zapSteps = (zap: Zap) => [
  zap.trigger?.type,
  ...[...zap.actions].sort((a, b) => (a.sortingOrder ?? 0) - (b.sortingOrder ?? 0)).map((a) => a.type),
]

export const zapTitle = (zap: Zap) => {
  if (zap.name) return zap.name
  const trigger = prettyName(zap.trigger?.type?.name) || "Trigger"
  const firstAction = zap.actions[0]?.type?.name
  return firstAction ? `${trigger} → ${prettyName(firstAction)}` : trigger
}

export const isWebhookZap = (zap: Zap) => !!zap.trigger?.type?.name?.toLowerCase().includes("webhook")

export const hookUrl = (zap: Zap) => `${HOOKS_URL}/hooks/catch/${zap.userId}/${zap.id}`

export const matchesQuery = (zap: Zap, query: string) => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [zapTitle(zap), zap.trigger?.type?.name, ...zap.actions.map((a) => a.type?.name)]
    .join(" ")
    .toLowerCase()
    .includes(q)
}

export const zapStats = (zaps: Zap[]) => {
  const steps = zaps.reduce((n, z) => n + 1 + z.actions.length, 0)
  const apps = new Set(
    zaps.flatMap((z) => [z.trigger?.type?.id, ...z.actions.map((a) => a.type?.id)]).filter(Boolean)
  )
  return [
    { label: "Workflows", value: zaps.length },
    { label: "Total steps", value: steps },
    { label: "Apps in use", value: apps.size },
    { label: "Webhook endpoints", value: zaps.filter(isWebhookZap).length },
  ]
}
