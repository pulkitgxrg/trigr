import axios from "axios"
import { API, SERVER_URL } from "./constants"
import type { WorkflowStep } from "./types"

export function validateWorkflow(trigger: WorkflowStep | null, actions: WorkflowStep[]) {
  if (!trigger) return "Add a trigger to start the workflow."
  if (actions.length === 0) return "Add at least one action."
  return null
}

export async function saveWorkflow(name: string, trigger: WorkflowStep, actions: WorkflowStep[]) {
  try {
    await axios.post(
      `${SERVER_URL}${API.zaps}`,
      {
        name,
        availableTriggerId: trigger.app.id,
        actions: actions.map((s) => ({ availableActionId: s.app.id, actionMetadata: s.metadata })),
      },
      { headers: { "Content-Type": "application/json" }, withCredentials: true }
    )
    return null
  } catch (err) {
    const e = err as { response?: { data?: { error?: string } }; message?: string }
    return e.response?.data?.error || e.message || "Couldn't save the workflow."
  }
}
