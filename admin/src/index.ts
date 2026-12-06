import "dotenv/config";
import path from "node:path";
import express, { Request, Response, Router } from "express";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const NAME_RE = /^[A-Za-z][A-Za-z0-9]{1,49}$/;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,49}$/;

type Kind = "action" | "trigger";
type Item = { id: string; name: string; image: string };

const store = {
  action: {
    list: () =>
      prisma.availableAction.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { actions: true } } },
      }),
    find: (id: string) => prisma.availableAction.findUnique({ where: { id } }),
    findByName: (name: string) =>
      prisma.availableAction.findFirst({ where: { name: { equals: name, mode: "insensitive" } } }),
    usage: (id: string) => prisma.action.count({ where: { actionId: id } }),
    create: (data: Item) => prisma.availableAction.create({ data }),
    update: (id: string, data: Omit<Item, "id">) => prisma.availableAction.update({ where: { id }, data }),
    remove: (id: string) => prisma.availableAction.delete({ where: { id } }),
  },
  trigger: {
    list: () =>
      prisma.availableTrigger.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { triggers: true } } },
      }),
    find: (id: string) => prisma.availableTrigger.findUnique({ where: { id } }),
    findByName: (name: string) =>
      prisma.availableTrigger.findFirst({ where: { name: { equals: name, mode: "insensitive" } } }),
    usage: (id: string) => prisma.trigger.count({ where: { triggerId: id } }),
    create: (data: Item) => prisma.availableTrigger.create({ data }),
    update: (id: string, data: Omit<Item, "id">) => prisma.availableTrigger.update({ where: { id }, data }),
    remove: (id: string) => prisma.availableTrigger.delete({ where: { id } }),
  },
};

function slugify(name: string) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validate(body: unknown, requireId: boolean): { data?: Item; error?: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const image = typeof input.image === "string" ? input.image.trim() : "";
  const rawId = typeof input.id === "string" ? input.id.trim() : "";

  if (!NAME_RE.test(name)) {
    return { error: "Name must be PascalCase letters and digits, like DiscordMessage (2–50 characters)." };
  }
  try {
    const url = new URL(image);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
  } catch {
    return { error: "Image must be a full http(s) URL." };
  }
  const id = rawId || slugify(name);
  if (requireId && !ID_RE.test(id)) {
    return { error: "ID must be lowercase letters, digits and dashes, like discord-message." };
  }
  return { data: { id, name, image } };
}

function routes(kind: Kind) {
  const s = store[kind];
  const label = kind === "action" ? "Action" : "Trigger";
  const router = Router();

  router.get("/", async (_req: Request, res: Response) => {
    const rows = await s.list();
    res.json(
      rows.map((row) => {
        const counts = row._count as Record<string, number>;
        return { id: row.id, name: row.name, image: row.image, usage: Object.values(counts)[0] ?? 0 };
      }),
    );
  });

  router.post("/", async (req: Request, res: Response) => {
    const { data, error } = validate(req.body, true);
    if (!data) return void res.status(400).json({ error });
    if (await s.find(data.id)) return void res.status(409).json({ error: `${label} ID "${data.id}" already exists.` });
    const sameName = await s.findByName(data.name);
    if (sameName) return void res.status(409).json({ error: `${label} name "${sameName.name}" already exists.` });
    res.status(201).json(await s.create(data));
  });

  router.put("/:id", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const existing = await s.find(id);
    if (!existing) return void res.status(404).json({ error: `${label} not found.` });
    const { data, error } = validate({ ...req.body, id }, false);
    if (!data) return void res.status(400).json({ error });
    const sameName = await s.findByName(data.name);
    if (sameName && sameName.id !== id) {
      return void res.status(409).json({ error: `${label} name "${sameName.name}" already exists.` });
    }
    res.json(await s.update(id, { name: data.name, image: data.image }));
  });

  router.delete("/:id", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    if (!(await s.find(id))) return void res.status(404).json({ error: `${label} not found.` });
    const usage = await s.usage(id);
    if (usage > 0) {
      return void res.status(409).json({
        error: `Used by ${usage} workflow step${usage === 1 ? "" : "s"}. Remove it from those workflows first.`,
      });
    }
    await s.remove(id);
    res.json({ ok: true });
  });

  return router;
}

const app = express();
app.use(express.json());
app.use("/api/actions", routes("action"));
app.use("/api/triggers", routes("trigger"));
app.use(express.static(path.join(__dirname, "..", "public")));

app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Something went wrong." });
});

const port = Number(process.env.PORT) || 4100;
app.listen(port, "127.0.0.1", () => {
  console.log(`Trigr admin running at http://localhost:${port}`);
});
