import express from "express";
import userRouter from "./router/user";
import zapRouter from "./router/zap";
import triggerRouter from "./router/trigger";
import actionRouter from "./router/action";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(cors({
  origin: ["http://localhost:3000", "https://macrobridge.vercel.app"],
  credentials: true,
}));
app.use(cookieParser());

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

const PORT = Number(process.env.PORT) || 8000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
