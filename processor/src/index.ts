import "dotenv/config";
import { Client } from "pg";
import type { Producer } from "kafkajs";
import { createKafka, ensureTopic } from "./kafka";
import prisma from "./db";

import { TOPIC_NAME } from "./constants";

const CHANNEL = "workflow_run_outbox";
const BATCH_SIZE = 10;
const FALLBACK_MS = 60_000;
const RETRY_MS = 5_000;

const SETUP_SQL = `
CREATE OR REPLACE FUNCTION notify_workflow_run_outbox() RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify('${CHANNEL}', '');
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER workflow_run_outbox_notify
AFTER INSERT ON "WorkflowRunOutbox"
FOR EACH STATEMENT EXECUTE FUNCTION notify_workflow_run_outbox();
`;

const kafka = createKafka("outbox-processor");

let pending = false;
let wake: (() => void) | null = null;

function signal() {
  pending = true;
  wake?.();
}

function waitForSignal(ms: number) {
  if (pending) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      wake = null;
      resolve();
    };

    const timer = setTimeout(done, ms);
    
    wake = done;
  });
}

async function listen(): Promise<void> {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  const retry = () => setTimeout(() => void listen(), RETRY_MS);

  client.on("notification", signal);
  client.on("error", (err) => console.error("Outbox listener error:", err));
  client.once("end", () => {
    console.warn(`Outbox listener disconnected, reconnecting in ${RETRY_MS / 1000}s`);
    retry();
  });

  try {
    await client.connect();
    await client.query(SETUP_SQL);
    await client.query(`LISTEN ${CHANNEL}`);
    
    console.log(`Listening for outbox inserts on "${CHANNEL}"`);
    
    signal();
  } catch (err) {
    console.error("Could not start outbox listener:", err);
    client.removeAllListeners("end");
    client.end().catch(() => undefined);
    
    retry();
  }
}

async function drain(producer: Producer) {
  while (true) {
    const rows = await prisma.workflowRunOutbox.findMany({
      orderBy: { availableAt: "asc" },
      take: BATCH_SIZE,
    });
    
    const now = Date.now();
    const due = rows.filter((r) => r.availableAt.getTime() <= now);

    if (due.length > 0) {
      await producer.send({
        topic: TOPIC_NAME,
        messages: due.map((r) => ({
          value: JSON.stringify({ workflowRunId: r.workflowRunId, stage: r.stage, attempt: r.attempt }),
        })),
      });
    
      await prisma.workflowRunOutbox.deleteMany({ where: { id: { in: due.map((r) => r.id) } } });
    
      console.log(`Queued ${due.length} workflow step(s)`);
    }

    const nextLater = rows[due.length];
    
    if (nextLater) return Math.min(Math.max(0, nextLater.availableAt.getTime() - now), FALLBACK_MS);
    
    if (rows.length < BATCH_SIZE) return FALLBACK_MS;
  }
}

async function main() {
  await ensureTopic(kafka, TOPIC_NAME);

  const producer = kafka.producer();
  await producer.connect();
  console.log("Processor connected to Kafka");

  await listen();

  while (true) {
    pending = false;
    
    let waitMs = FALLBACK_MS;
    
    try {
      waitMs = await drain(producer);
    } catch (err) {
      console.error("Processor loop error:", err);
      waitMs = RETRY_MS;
    }
    await waitForSignal(waitMs);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
