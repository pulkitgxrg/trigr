import "server-only";
import { connection } from "next/server";
import { prisma } from "./db";
import type { Kind } from "./catalog";
import type { ItemInput } from "./validation";

export type CatalogEntry = ItemInput & { usage: number };

const insensitive = (name: string) => ({ name: { equals: name, mode: "insensitive" as const } });

export async function listItems(kind: Kind): Promise<CatalogEntry[]> {
  await connection();
  if (kind === "action") {
    const rows = await prisma.availableAction.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { actions: true } } },
    });
    return rows.map(({ _count, ...row }) => ({ ...row, usage: _count.actions }));
  }
  const rows = await prisma.availableTrigger.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { triggers: true } } },
  });
  return rows.map(({ _count, ...row }) => ({ ...row, usage: _count.triggers }));
}

export async function countItems(): Promise<Record<Kind, number>> {
  await connection();
  const [action, trigger] = await Promise.all([prisma.availableAction.count(), prisma.availableTrigger.count()]);
  return { action, trigger };
}

export const findItem = (kind: Kind, id: string) =>
  kind === "action"
    ? prisma.availableAction.findUnique({ where: { id } })
    : prisma.availableTrigger.findUnique({ where: { id } });

export const findItemByName = (kind: Kind, name: string) =>
  kind === "action"
    ? prisma.availableAction.findFirst({ where: insensitive(name) })
    : prisma.availableTrigger.findFirst({ where: insensitive(name) });

export const countUsage = (kind: Kind, id: string) =>
  kind === "action"
    ? prisma.action.count({ where: { actionId: id } })
    : prisma.trigger.count({ where: { triggerId: id } });

export const createItem = (kind: Kind, data: ItemInput) =>
  kind === "action" ? prisma.availableAction.create({ data }) : prisma.availableTrigger.create({ data });

export const updateItem = (kind: Kind, id: string, data: Omit<ItemInput, "id">) =>
  kind === "action"
    ? prisma.availableAction.update({ where: { id }, data })
    : prisma.availableTrigger.update({ where: { id }, data });

export const deleteItem = (kind: Kind, id: string) =>
  kind === "action"
    ? prisma.availableAction.delete({ where: { id } })
    : prisma.availableTrigger.delete({ where: { id } });
