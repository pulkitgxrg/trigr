import prisma from "./utils/db";
import { Prisma } from "./generated/prisma/client";

const MESSAGE_LIMIT = 500;

type RunStatus = "running" | "success" | "failed" | "stopped";
type StepStatus = "success" | "failed" | "stopped" | "skipped";
type StepEntry = {
  stage: number;
  actionName: string;
  status: StepStatus;
  message: string;
  durationMs?: number;
  output?: string;
};
type ActionRef = { sortingOrder: number; type: { name: string } };

const clip = (text: string) => (text.length > MESSAGE_LIMIT ? `${text.slice(0, MESSAGE_LIMIT - 1)}…` : text);

export const errorText = (err: unknown) => clip(err instanceof Error ? err.message : String(err));

async function safely(label: string, write: () => Promise<unknown>) {
  try {
    await write();
  } catch (err) {
    console.error(`Could not record ${label}:`, err);
  }
}

export const setRunStatus = (workflowRunId: string, status: RunStatus) =>
  safely(`run ${status}`, () =>
    prisma.workflowRun.update({
      where: { id: workflowRunId },
      data: { status, ...(status === "running" ? {} : { finishedAt: new Date() }) },
    }),
  );

export const logSteps = (workflowRunId: string, steps: StepEntry[]) =>
  safely("steps", () =>
    prisma.workflowRunStep.createMany({
      data: steps.map((step) => ({ ...step, workflowRunId, message: clip(step.message) })),
      skipDuplicates: true,
    }),
  );

export const findStep = (workflowRunId: string, stage: number) =>
  prisma.workflowRunStep.findUnique({ where: { workflowRunId_stage: { workflowRunId, stage } } });

export const stepKey = (stage: number) => `step${stage + 2}`;

export async function withStepOutputs(workflowRunId: string, data: unknown) {
  const steps = await prisma.workflowRunStep.findMany({
    where: { workflowRunId, status: "success", output: { not: Prisma.DbNull } },
    select: { stage: true, output: true },
  });
  if (steps.length === 0) return data;
  const base = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  return { ...base, ...Object.fromEntries(steps.map((step) => [stepKey(step.stage), { output: step.output }])) };
}

export const skippedAfter = (actions: ActionRef[], stage: number, reason: string): StepEntry[] =>
  actions
    .filter((action) => action.sortingOrder > stage)
    .map((action) => ({ stage: action.sortingOrder, actionName: action.type.name, status: "skipped", message: reason }));
