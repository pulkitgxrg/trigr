import prisma from "../db";
import { zapCreateSchema } from "../types";
import { RequestHandler } from "express";
import { sealMetadata } from "../secrets";

export const createZapHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const body = req.body;
  const parsedData = zapCreateSchema.safeParse(body);

  if (!parsedData.success) {
    res.status(411).json({
      message: "Incorrect inputs",
    });
    return;
  }

  try {
    // Validate that the trigger exists
    const trigger = await prisma.availableTrigger.findUnique({
      where: { id: parsedData.data.availableTriggerId },
    });

    if (!trigger) {
      res.status(400).json({ error: "Trigger not found" });
      return;
    }

    // Validate that all actions exist
    const actionIds = [...new Set(parsedData.data.actions.map((action) => action.availableActionId))];
    const existingActions = await prisma.availableAction.findMany({
      where: { id: { in: actionIds } },
    });

    if (existingActions.length !== actionIds.length) {
      const foundIds = existingActions.map(action => action.id);
      const missingIds = actionIds.filter(id => !foundIds.includes(id));
      res.status(400).json({ 
        error: `Actions not found: ${missingIds.join(', ')}` 
      });
      return;
    }

    const actionMetadata = await Promise.all(
      parsedData.data.actions.map((x) => sealMetadata(x.actionMetadata, String(userId))),
    );

    const zapId = await prisma.$transaction(async (tx) => {
      const zap = await tx.workflow.create({
        data: {
          name: parsedData.data.name || null,
          userId: userId,
          triggerId: "",
          actions: {
            create: parsedData.data.actions.map((x, index) => ({
              actionId: x.availableActionId,
              sortingOrder: index,
              metadata: actionMetadata[index] as object,
            })),
          },
        },
      });

      const triggerInstance = await tx.trigger.create({
        data: {
          triggerId: parsedData.data.availableTriggerId,
          workflowId: zap.id,
        },
      });

      await tx.workflow.update({
        where: {
          id: zap.id,
        },
        data: {
          triggerId: triggerInstance.id,
        },
      });

      return zap.id;
    });

    res.status(200).json({
      zapId,
    });
    return;
  } catch (error: any) {
    console.error("Error creating zap:", error);
    res.status(500).json({ error: error.message });
    return;
  }
};

export const getZapsHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const zaps = await prisma.workflow.findMany({
    where: {
      userId: userId,
    },
    include: {
      actions: {
        include: {
          type: true,
        },
      },
      trigger: {
        include: {
          type: true,
        },
      },
    },
  });

  res.status(200).json({ zaps });
  return;
};

export const getZapHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId } = req.params as { zapId: string };

  const zap = await prisma.workflow.findFirst({
    where: {
      id: zapId,
      userId: userId,
    },
    include: {
      actions: {
        include: {
          type: true,
        },
      },
      trigger: {
        include: {
          type: true,
        },
      },
    },
  });

  res.status(200).json({ zap });
  return;
};

export const updateZapHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId } = req.params as { zapId: string };
  const parsedData = zapCreateSchema.safeParse(req.body);

  if (!parsedData.success) {
    res.status(411).json({
      message: "Incorrect inputs",
    });
    return;
  }

  try {
    const existing = await prisma.workflow.findFirst({
      where: { id: zapId, userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }

    const trigger = await prisma.availableTrigger.findUnique({
      where: { id: parsedData.data.availableTriggerId },
    });

    if (!trigger) {
      res.status(400).json({ error: "Trigger not found" });
      return;
    }

    const actionIds = [...new Set(parsedData.data.actions.map((action) => action.availableActionId))];
    const existingActions = await prisma.availableAction.findMany({
      where: { id: { in: actionIds } },
    });

    if (existingActions.length !== actionIds.length) {
      const foundIds = existingActions.map((action) => action.id);
      const missingIds = actionIds.filter((id) => !foundIds.includes(id));
      res.status(400).json({
        error: `Actions not found: ${missingIds.join(", ")}`,
      });
      return;
    }

    const actionMetadata = await Promise.all(
      parsedData.data.actions.map((x) => sealMetadata(x.actionMetadata, String(userId))),
    );

    await prisma.$transaction(async (tx) => {
      const triggerInstance = await tx.trigger.upsert({
        where: { workflowId: zapId },
        update: {
          triggerId: parsedData.data.availableTriggerId,
          metadata: parsedData.data.triggerMetadata ?? {},
        },
        create: {
          workflowId: zapId,
          triggerId: parsedData.data.availableTriggerId,
          metadata: parsedData.data.triggerMetadata ?? {},
        },
      });

      await tx.action.deleteMany({ where: { workflowId: zapId } });

      await tx.workflow.update({
        where: { id: zapId },
        data: {
          name: parsedData.data.name === undefined ? undefined : parsedData.data.name || null,
          triggerId: triggerInstance.id,
          actions: {
            create: parsedData.data.actions.map((x, index) => ({
              actionId: x.availableActionId,
              sortingOrder: index,
              metadata: actionMetadata[index] as object,
            })),
          },
        },
      });
    });

    res.status(200).json({ zapId });
    return;
  } catch (error: any) {
    console.error("Error updating zap:", error);
    res.status(500).json({ error: error.message });
    return;
  }
};

export const deleteZapHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId } = req.params as { zapId: string };

  try {
    const existing = await prisma.workflow.findFirst({
      where: { id: zapId, userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }

    await prisma.$transaction([
      prisma.workflowRunOutbox.deleteMany({ where: { workflowRun: { workflowId: zapId } } }),
      prisma.workflowRun.deleteMany({ where: { workflowId: zapId } }),
      prisma.action.deleteMany({ where: { workflowId: zapId } }),
      prisma.trigger.deleteMany({ where: { workflowId: zapId } }),
      prisma.workflow.delete({ where: { id: zapId } }),
    ]);

    res.status(200).json({ message: "Workflow deleted" });
    return;
  } catch (error: any) {
    console.error("Error deleting zap:", error);
    res.status(500).json({ error: error.message });
    return;
  }
};

const RUNS_PAGE = 25;

export const getZapRunsHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId } = req.params as { zapId: string };

  try {
    const owned = await prisma.workflow.findFirst({ where: { id: zapId, userId }, select: { id: true } });
    if (!owned) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }

    const runs = await prisma.workflowRun.findMany({
      where: { workflowId: zapId },
      orderBy: { createdAt: "desc" },
      take: RUNS_PAGE,
      select: {
        id: true,
        status: true,
        createdAt: true,
        finishedAt: true,
        metadata: true,
        steps: {
          orderBy: { stage: "asc" },
          select: { id: true, stage: true, actionName: true, status: true, message: true, durationMs: true, createdAt: true },
        },
      },
    });

    res.status(200).json({ runs });
    return;
  } catch (error: any) {
    console.error("Error loading runs:", error);
    res.status(500).json({ error: "Could not load run history" });
    return;
  }
};

const ACTIVE_RUN_STATUSES = ["queued", "running"];

const ownsWorkflow = (zapId: string, userId: number) =>
  prisma.workflow.findFirst({ where: { id: zapId, userId }, select: { id: true } });

async function deleteFinishedRuns(where: { workflowId: string; id?: string }) {
  const finished = { ...where, status: { notIn: ACTIVE_RUN_STATUSES } };
  const [, deleted] = await prisma.$transaction([
    prisma.workflowRunOutbox.deleteMany({ where: { workflowRun: finished } }),
    prisma.workflowRun.deleteMany({ where: finished }),
  ]);
  return deleted.count;
}

export const deleteZapRunsHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId } = req.params as { zapId: string };

  try {
    if (!(await ownsWorkflow(zapId, userId))) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }

    const deleted = await deleteFinishedRuns({ workflowId: zapId });
    const active = await prisma.workflowRun.count({ where: { workflowId: zapId, status: { in: ACTIVE_RUN_STATUSES } } });
    res.status(200).json({ deleted, active });
    return;
  } catch (error: any) {
    console.error("Error clearing runs:", error);
    res.status(500).json({ error: "Could not clear the run history" });
    return;
  }
};

export const deleteZapRunHandler: RequestHandler = async (req, res) => {
  // @ts-ignore
  const userId = req.id;
  if (!userId) {
    res.status(401).json({ error: "Invalid user ID" });
    return;
  }

  const { zapId, runId } = req.params as { zapId: string; runId: string };

  try {
    if (!(await ownsWorkflow(zapId, userId))) {
      res.status(404).json({ error: "Workflow not found" });
      return;
    }

    if ((await deleteFinishedRuns({ workflowId: zapId, id: runId })) > 0) {
      res.status(200).json({ deleted: 1 });
      return;
    }

    const run = await prisma.workflowRun.findFirst({ where: { id: runId, workflowId: zapId }, select: { status: true } });
    if (run) {
      res.status(409).json({ error: "This run is still in progress. Delete it once it finishes." });
      return;
    }
    res.status(404).json({ error: "Run not found" });
    return;
  } catch (error: any) {
    console.error("Error deleting run:", error);
    res.status(500).json({ error: "Could not delete the run" });
    return;
  }
};
