import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

const store = new AsyncLocalStorage<PrismaClient>();

export function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 1 });
  return new PrismaClient({ adapter });
}

export function runWithPrisma<T>(client: PrismaClient, fn: () => T): T {
  return store.run(client, fn);
}

const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = store.getStore();
    if (!client) throw new Error("Prisma client accessed outside of a request");
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export default prisma;
