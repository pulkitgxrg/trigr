import "dotenv/config";
import { createKafka, ensureTopic } from "./kafka";
import prisma from "./db";

import { TOPIC_NAME } from "./constants";

const kafka = createKafka("outbox-processor");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  await ensureTopic(kafka, TOPIC_NAME);

  const producer = kafka.producer();
  await producer.connect();
  console.log("Processor connected to Kafka");

  while (true) {
    try {
      const pendingRows = await prisma.workflowRunOutbox.findMany({
        where: { availableAt: { lte: new Date() } },
        orderBy: { availableAt: "asc" },
        take: 10,
      });

      if (pendingRows.length > 0) {
        await producer.send({
          topic: TOPIC_NAME,
          messages: pendingRows.map((r) => ({
            value: JSON.stringify({ workflowRunId: r.workflowRunId, stage: r.stage, attempt: r.attempt }),
          })),
        });

        await prisma.workflowRunOutbox.deleteMany({
          where: {
            id: {
              in: pendingRows.map((x) => x.id),
            },
          },
        });

        console.log(`Queued ${pendingRows.length} workflow step(s)`);
      }
    } catch (err) {
      console.error("Processor loop error:", err);
    }

    await sleep(3000);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
