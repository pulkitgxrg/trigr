import axios from "axios";
import { API, SERVER_URL } from "./constants";
import { authHeaders } from "./auth";
import { autoPosition } from "./editor";
import { zapTitle } from "./zaps";
import type { WorkflowStep, Zap } from "./types";

const errorMessage = (err: unknown, fallback: string) => {
  const e = err as {
    response?: { data?: { error?: string } };
    message?: string;
  };
  return e.response?.data?.error || e.message || fallback;
};

export function validateWorkflow(
  trigger: WorkflowStep | null,
  actions: WorkflowStep[],
) {
  if (!trigger) return "Add a trigger to start the workflow.";
  if (actions.length === 0) return "Add at least one action.";
  return null;
}

export async function saveWorkflow(
  name: string,
  trigger: WorkflowStep,
  actions: WorkflowStep[],
  workflowId?: string,
) {
  const body = {
    name,
    availableTriggerId: trigger.app.id,
    triggerMetadata: trigger.metadata,
    actions: actions.map((s) => ({
      availableActionId: s.app.id,
      actionMetadata: s.metadata,
    })),
  };
  const config = {
    headers: { "Content-Type": "application/json", ...authHeaders() },
    withCredentials: true,
  };
  try {
    if (workflowId)
      await axios.put(`${SERVER_URL}${API.zaps}/${workflowId}`, body, config);
    else await axios.post(`${SERVER_URL}${API.zaps}`, body, config);
    return null;
  } catch (err) {
    return errorMessage(err, "Couldn't save the workflow.");
  }
}

export async function loadWorkflow(
  workflowId: string,
): Promise<
  { name: string; steps: WorkflowStep[]; error: null } | { error: string }
> {
  try {
    const res = await axios.get(`${SERVER_URL}${API.zaps}/${workflowId}`, {
      headers: authHeaders(),
      withCredentials: true,
    });
    const zap = res.data.zap as Zap | null;
    if (!zap) return { error: "This workflow doesn't exist or isn't yours." };

    const steps: WorkflowStep[] = [];
    if (zap.trigger?.type) {
      steps.push({
        id: `trigger-${zap.trigger.id}`,
        type: "trigger",
        app: zap.trigger.type,
        position: autoPosition(0),
        metadata: zap.trigger.metadata ?? {},
      });
    }
    const ordered = [...zap.actions].sort(
      (a, b) => (a.sortingOrder ?? 0) - (b.sortingOrder ?? 0),
    );
    ordered.forEach((a, i) => {
      if (!a.type) return;
      steps.push({
        id: `action-${a.id}`,
        type: "action",
        app: a.type,
        position: autoPosition(i + 1),
        metadata: a.metadata ?? {},
      });
    });
    return { name: zapTitle(zap), steps, error: null };
  } catch (err) {
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 401)
      return {
        error: "Your session expired. Sign in again to edit this workflow.",
      };
    return { error: errorMessage(err, "Couldn't load the workflow.") };
  }
}

export async function deleteWorkflow(workflowId: string) {
  try {
    await axios.delete(`${SERVER_URL}${API.zaps}/${workflowId}`, { headers: authHeaders(), withCredentials: true })
    return null
  } catch (err) {
    return errorMessage(err, "Couldn't delete the workflow.")
  }
}
