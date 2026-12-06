require("dotenv").config();

import prisma from "./utils/db";
import { createKafka, ensureTopic } from "./kafka";
import { Prisma } from "./generated/prisma/client";
import { parse } from "./parser";

import { TOPIC_NAME } from "./constants";
import { sendEmail, SmtpCredentials } from "./email";
import { isSealed, openIfSealed, openSecret } from "./secrets";
import { parseHeaders, sendDiscordMessage, sendHttpRequest, sendSlackMessage } from "./integrations";
import { sendSol } from "./solana";

type JsonObject = Prisma.JsonObject;

const kafka = createKafka("workflow-worker");

async function main() {
  const consumer = kafka.consumer({ groupId: "main-worker" });
  await consumer.connect();
  const producer = kafka.producer();
  await producer.connect();

  await ensureTopic(kafka, TOPIC_NAME);

  await consumer.subscribe({ topic: TOPIC_NAME, fromBeginning: true });

  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ topic, partition, message }) => {
      console.log({
        partition,
        offset: message.offset,
        value: message.value?.toString(),
      });

      const value = message.value?.toString();
      if (!value) {
        console.warn("No value found");
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      let parsedValue;
      try {
        parsedValue = JSON.parse(value);
      } catch (err) {
        console.warn("Invalid JSON in message!");
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      const workflowRunId = parsedValue.workflowRunId;
      const stage = parsedValue.stage;

      if (!workflowRunId || typeof stage !== "number") {
        console.warn("Missing workflowRunId or stage!");
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      const workflowRun = await prisma.workflowRun.findUnique({
        where: {
          id: workflowRunId,
        },
        include: {
          workflow: {
            include: {
              actions: { include: { type: true } },
            },
          },
        },
      });

      if (!workflowRun?.workflow?.actions) {
        console.warn(`No workflow or actions found for workflowRunId ${workflowRunId}`);
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      const currentAction = workflowRun.workflow.actions.find(
        (x) => x.sortingOrder === stage
      );
      if (!currentAction) {
        console.warn(`No action found at stage ${stage}`);
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      const runMetadata = workflowRun.metadata;

      console.log("Action type: ", currentAction.type.name);

      try {
        if (currentAction.type.name === "SendEmail") {
          const body = parse(
            (currentAction.metadata as JsonObject)?.body as string,
            runMetadata
          );
          const to = parse(
            (currentAction.metadata as JsonObject)?.email as string,
            runMetadata
          );
          if (!to || !body) throw new Error("Invalid email action fields");

          const meta = currentAction.metadata as JsonObject;
          const smtpUser = typeof meta?.smtpUser === "string" ? meta.smtpUser.trim() : "";
          const smtpPassword = meta?.smtpPassword;
          let smtp: SmtpCredentials | undefined;
          if (smtpUser && isSealed(smtpPassword)) {
            smtp = {
              user: smtpUser,
              pass: await openSecret(smtpPassword, String(workflowRun.workflow.userId)),
              host: typeof meta?.smtpHost === "string" ? meta.smtpHost.trim() : undefined,
            };
          }

          await sendEmail(to, body, smtp);
        }

        if (currentAction.type.name === "SendSol") {
          const amount = parse(
            (currentAction.metadata as JsonObject)?.amount as string,
            runMetadata
          );
          const to = parse(
            (currentAction.metadata as JsonObject)?.to as string,
            runMetadata
          );
          if (!to || !amount) throw new Error("Invalid solana action fields");

          await sendSol(to, amount);
        }

        const actionMeta = (currentAction.metadata ?? {}) as JsonObject;
        const owner = String(workflowRun.workflow.userId);
        const field = (key: string) => {
          const value = actionMeta[key];
          return typeof value === "string" ? value : "";
        };

        if (currentAction.type.name === "DiscordMessage") {
          const webhookUrl = await openIfSealed(actionMeta.discordWebhookUrl, owner);
          const message = parse(field("message"), runMetadata);
          if (!webhookUrl || !message) throw new Error("Invalid Discord action fields");

          await sendDiscordMessage(webhookUrl, message);
        }

        if (currentAction.type.name === "SlackMessage") {
          const webhookUrl = await openIfSealed(actionMeta.slackWebhookUrl, owner);
          const message = parse(field("message"), runMetadata);
          if (!webhookUrl || !message) throw new Error("Invalid Slack action fields");

          await sendSlackMessage(webhookUrl, message);
        }

        if (currentAction.type.name === "HttpRequest") {
          const url = parse(field("url"), runMetadata);
          if (!url) throw new Error("Invalid HTTP request action fields");
          const rawHeaders = await openIfSealed(actionMeta.httpHeaders, owner);
          const headers = Object.fromEntries(
            Object.entries(parseHeaders(rawHeaders)).map(([k, v]) => [k, parse(v, runMetadata)]),
          );

          const status = await sendHttpRequest({
            url,
            method: field("method"),
            headers,
            body: parse(field("body"), runMetadata),
          });
          console.log(`HTTP request to ${new URL(url).host} returned ${status}`);
        }
      } catch (err) {
        console.error("Error processing action:", err);
        await consumer.commitOffsets([
          { topic, partition, offset: message.offset },
        ]);
        return;
      }

      await new Promise((r) => setTimeout(r, 500));

      const lastStage = (workflowRun.workflow.actions.length || 1) - 1;
      if (stage < lastStage) {
        await producer.send({
          topic,
          messages: [
            {
              value: JSON.stringify({
                workflowRunId,
                stage: stage + 1,
              }),
            },
          ],
        });
      }

      await consumer.commitOffsets([
        { topic, partition, offset: message.offset },
      ]);
    },
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
