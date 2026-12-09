import "dotenv/config";

import prisma from "./utils/db";
import { createKafka, ensureTopic } from "./kafka";
import { TOPIC_NAME } from "./constants";
import { ACTIONS, createActionContext } from "./integrations";
import { errorText, findStep, logSteps, setRunStatus, skippedAfter, withStepOutputs } from "./runLog";
import { MAX_ATTEMPTS, isRetryable, retryDelayMs, scheduleRetry } from "./retry";

const NEXT_STEP_DELAY_MS = 500;
const HEARTBEAT_MS = 5_000;
const FINISHED = new Set(["success", "failed", "stopped"]);

type StageMessage = { workflowRunId: string; stage: number; attempt: number };

function readMessage(value: string | undefined): StageMessage | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value);
    if (typeof parsed?.workflowRunId !== "string" || typeof parsed?.stage !== "number") return null;
    const attempt = Number.isInteger(parsed.attempt) && parsed.attempt > 0 ? parsed.attempt : 1;
    return { workflowRunId: parsed.workflowRunId, stage: parsed.stage, attempt };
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
    eachMessage: async ({ topic, partition, message, heartbeat }) => {
      const commit = () => consumer.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);

      const job = readMessage(message.value?.toString());
      if (!job) {
        console.warn(`Skipping invalid message at offset ${message.offset}`);
        return commit();
      }
      const { workflowRunId, stage, attempt } = job;

      const run = await loadRun(workflowRunId);
      const actions = [...(run?.workflow.actions ?? [])].sort((a, b) => a.sortingOrder - b.sortingOrder);
      const index = actions.findIndex((a) => a.sortingOrder === stage);
      if (!run || index === -1) {
        console.warn(`No action at stage ${stage} for run ${workflowRunId}`);
        return commit();
      }
      if (FINISHED.has(run.status)) {
        console.log(`Run ${workflowRunId} already ${run.status}, skipping stage ${stage}`);
        return commit();
      }

      const action = actions[index];
      const name = action.type.name;
      const next = actions[index + 1];

      const advance = async () => {
        if (!next) return setRunStatus(workflowRunId, "success");
        await new Promise((resolve) => setTimeout(resolve, NEXT_STEP_DELAY_MS));
        await producer.send({
          topic,
          messages: [{ value: JSON.stringify({ workflowRunId, stage: next.sortingOrder, attempt: 1 }) }],
        });
      };

      const logged = await findStep(workflowRunId, stage);
      if (logged) {
        console.log(`Run ${workflowRunId} stage ${stage} already ${logged.status}, not running it again`);
        if (logged.status === "success") await advance();
        return commit();
      }

      const startedAt = Date.now();
      console.log(`Run ${workflowRunId} stage ${stage}: ${name}${attempt > 1 ? ` (attempt ${attempt})` : ""}`);
      if (stage === actions[0].sortingOrder && attempt === 1) await setRunStatus(workflowRunId, "running");

      const beat = setInterval(() => heartbeat().catch(() => undefined), HEARTBEAT_MS);
      try {
        const handler = ACTIONS[name];
        if (!handler) throw new Error(`${name} isn't supported by this worker yet`);

        const data = await withStepOutputs(workflowRunId, run.metadata);
        const ctx = createActionContext(action.metadata, data, String(run.workflow.userId));
        const { summary, stop, output } = await handler(ctx);
        const durationMs = Date.now() - startedAt;
        const message = attempt > 1 ? `${summary} (on attempt ${attempt})` : summary;
        console.log(`  ${stop ? "stopped" : "done"}: ${message}`);

        if (stop) {
          await logSteps(workflowRunId, [
            { stage, actionName: name, status: "stopped", message, durationMs },
            ...skippedAfter(actions, stage, "Skipped because the filter didn't match"),
          ]);
          await setRunStatus(workflowRunId, "stopped");
          return commit();
        }

        await logSteps(workflowRunId, [{ stage, actionName: name, status: "success", message, durationMs, output }]);
      } catch (err) {
        if (isRetryable(err) && attempt < MAX_ATTEMPTS) {
          const delayMs = retryDelayMs(attempt, err);
          console.warn(`  attempt ${attempt} failed, retrying in ${Math.round(delayMs / 1000)}s: ${errorText(err)}`);
          await scheduleRetry(workflowRunId, stage, attempt + 1, delayMs);
          return commit();
        }

        const reason = attempt > 1 ? `Failed after ${attempt} attempts: ${errorText(err)}` : errorText(err);
        console.error(`  failed: ${reason}`);
        await logSteps(workflowRunId, [
          { stage, actionName: name, status: "failed", message: reason, durationMs: Date.now() - startedAt },
          ...skippedAfter(actions, stage, "Skipped because an earlier step failed"),
        ]);
        await setRunStatus(workflowRunId, "failed");
        return commit();
      } finally {
        clearInterval(beat);
      }

      await advance();
      await commit();
    },
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
