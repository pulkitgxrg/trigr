import { TINTS } from "./constants"

const DISPLAY_NAMES: Record<string, string> = {
  AiStep: "AI Step",
  HttpRequest: "HTTP Request",
  TeamsMessage: "Teams Message",
  GoogleChatMessage: "Google Chat Message",
  NtfyMessage: "ntfy Notification",
}

export const prettyName = (name = "") => DISPLAY_NAMES[name] ?? name.replace(/([a-z])([A-Z])/g, "$1 $2")

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const tintFor = (name = "") => {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return TINTS[hash % TINTS.length]
}
