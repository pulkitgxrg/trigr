import "dotenv/config";

import prisma from "./utils/db";
import { createKafka, ensureTopic } from "./kafka";
import { TOPIC_NAME } from "./constants";
import { ACTIONS, createActionContext } from "./integrations";
import { errorText, logSteps, setRunStatus, skippedAfter } from "./runLog";

const NEXT_STEP_DELAY_MS = 500;

type StageMessage = { workflowRunId: string; stage: number };

function readMessage(value: string | undefined): StageMessage | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed?.workflowRunId !== "string" || typeof parsed?.stage !== "number") return null;
    return { workflowRunId: parsed.workflowRunId, stage: parsed.stage };
  } catch {
    return null;
  }
}

const loadRun = (workflowRunId: string) =>
  prisma.workflowRun.findUnique({
    where: { id: workflowRunId },
    include: { workflow: { include: { actions: { include: { type: true } } } } },
  });

async function main() {
  const kafka = createKafka("workflow-worker");
  const consumer = kafka.consumer({ groupId: "main-worker" });
  const producer = kafka.producer();
  await consumer.connect();
  await producer.connect();
  await ensureTopic(kafka, TOPIC_NAME);
  await consumer.subscribe({ topic: TOPIC_NAME, fromBeginning: true });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) => {
      const commit = () => consumer.commitOffsets([{ topic, partition, offset: message.offset }]);

      const job = readMessage(message.value?.toString());
      if (!job) {
        console.warn(`Skipping invalid message at offset ${message.offset}`);
        return commit();
      }
      const { workflowRunId, stage } = job;

      const run = await loadRun(workflowRunId);
      const actions = [...(run?.workflow.actions ?? [])].sort((a, b) => a.sortingOrder - b.sortingOrder);
      const action = actions.find((a) => a.sortingOrder === stage);
      if (!run || !action) {
        console.warn(`No action at stage ${stage} for run ${workflowRunId}`);
        return commit();
      }

      const name = action.type.name;
      const isLast = stage >= actions[actions.length - 1].sortingOrder;
      const startedAt = Date.now();
      console.log(`Run ${workflowRunId} stage ${stage}: ${name}`);

      if (stage === 0) await setRunStatus(workflowRunId, "running");

      try {
        const handler = ACTIONS[name];
        if (!handler) throw new Error(`${name} isn't supported by this worker yet`);

        const ctx = createActionContext(action.metadata, run.metadata, String(run.workflow.userId));
        const { summary, stop } = await handler(ctx);
        const durationMs = Date.now() - startedAt;
        console.log(`  ${stop ? "stopped" : "done"}: ${summary}`);

        if (stop) {
          await logSteps(workflowRunId, [
            { stage, actionName: name, status: "stopped", message: summary, durationMs },
            ...skippedAfter(actions, stage, "Skipped because the filter didn't match"),
          ]);
          await setRunStatus(workflowRunId, "stopped");
          return commit();
        }

        await logSteps(workflowRunId, [{ stage, actionName: name, status: "success", message: summary, durationMs }]);
      } catch (err) {
        console.error(`  failed: ${errorText(err)}`);
        await logSteps(workflowRunId, [
          { stage, actionName: name, status: "failed", message: errorText(err), durationMs: Date.now() - startedAt },
          ...skippedAfter(actions, stage, "Skipped because an earlier step failed"),
        ]);
        await setRunStatus(workflowRunId, "failed");
        return commit();
      }

      if (isLast) {
        await setRunStatus(workflowRunId, "success");
      } else {
        await new Promise((resolve) => setTimeout(resolve, NEXT_STEP_DELAY_MS));
        const next = actions[actions.findIndex((a) => a.sortingOrder === stage) + 1].sortingOrder;
        await producer.send({ topic, messages: [{ value: JSON.stringify({ workflowRunId, stage: next }) }] });
      }

      await commit();
    },
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
