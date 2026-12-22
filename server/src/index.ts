import { httpServerHandler } from "cloudflare:node";
import express from "express";
import userRouter from "./router/user";
import zapRouter from "./router/zap";
import triggerRouter from "./router/trigger";
import actionRouter from "./router/action";
import cors from "cors";
import cookieParser from "cookie-parser";
import { getJwtSecret } from "./config";
import { createPrismaClient, runWithPrisma } from "./db";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000,https://trigr.vercel.app,https://trigr.pulkitgarg.dev")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(express.json());
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use(cookieParser());

app.use((req, res, next) => {
  getJwtSecret();
  next();
});

app.use((req, res, next) => {
  const client = createPrismaClient();
  res.on("close", () => {
    client.$disconnect().catch(() => {});
  });
  runWithPrisma(client, next);
});

app.get("/", (req, res) => {
  res.send({
    message: "Hi There! Welcome to Trigr",
  });
});

app.use("/api/user", userRouter);
app.use("/api/zap", zapRouter);
app.use("/api/trigger", triggerRouter);
app.use("/api/action", actionRouter);

app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(500).send({ error: "Something went wrong in the server!" });
});

const PORT = 8000;

app.listen(PORT);

export default httpServerHandler({ port: PORT });
