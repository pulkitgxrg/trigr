import { httpServerHandler } from "cloudflare:node";
import express, { RequestHandler } from "express";
import prisma, { createPrismaClient, runWithPrisma } from "./db";

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  const client = createPrismaClient();
  res.on("close", () => {
    client.$disconnect().catch(() => {});
  });
  runWithPrisma(client, next);
});

const webhookHandler: RequestHandler = async (req, res) => {
  try {
    const { userId, zapId } = req.params as { userId: string; zapId: string };
    const body = req.body ?? {};

    await prisma.workflowRun.create({
      data: {
        workflowId: zapId,
        metadata: body,
        outbox: { create: {} },
      },
    });

    res.json({
      message: "Webhook received",
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2003") {
      res.status(404).json({ message: "Workflow not found" });
      return;
    }
    console.error("Error handling webhook:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/hooks/catch/:userId/:zapId", webhookHandler);

const PORT = 8002;

app.listen(PORT);

export default httpServerHandler({ port: PORT });
