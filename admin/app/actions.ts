"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { isKind, KIND_LABELS, kindPath, type Kind } from "@/lib/catalog";
import { countUsage, createItem, deleteItem, findItem, findItemByName, updateItem } from "@/lib/store";
import { validateItem, type FieldErrors, type ItemInput } from "@/lib/validation";

export type SaveState = { message?: string; errors?: FieldErrors };
export type DeleteState = { message?: string };

const field = (formData: FormData, key: keyof ItemInput) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? "An" : "A"} ${word}`;

const knownError = (err: unknown, code: string) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;

function finish(kind: Kind, notice: string): never {
  revalidatePath("/", "layout");
  redirect(`${kindPath(kind)}?notice=${encodeURIComponent(notice)}`);
}

export async function saveItem(
  kind: Kind,
  editingId: string | null,
  _previous: SaveState,
  formData: FormData,
): Promise<SaveState> {
  if (!isKind(kind) || (editingId !== null && typeof editingId !== "string")) {
    return { message: "Invalid request." };
  }
  const label = KIND_LABELS[kind].singular;
  const result = validateItem(
    { id: editingId ?? field(formData, "id"), name: field(formData, "name"), image: field(formData, "image") },
    { requireId: editingId === null },
  );
  if (!result.data) return { errors: result.errors };
  const { id, name, image } = result.data;

  const sameName = await findItemByName(kind, name);
  if (sameName && sameName.id !== editingId) {
    return { errors: { name: `${withArticle(label)} named "${sameName.name}" already exists.` } };
  }

  try {
    if (editingId === null) {
      if (await findItem(kind, id)) return { errors: { id: `${withArticle(label)} with ID "${id}" already exists.` } };
      await createItem(kind, { id, name, image });
    } else {
      await updateItem(kind, editingId, { name, image });
    }
  } catch (err) {
    if (knownError(err, "P2002")) return { errors: { id: `${withArticle(label)} with ID "${id}" already exists.` } };
    if (knownError(err, "P2025")) return { message: `This ${label} no longer exists.` };
    throw err;
  }

  finish(kind, editingId === null ? `Added ${name}` : `Saved ${name}`);
}

export async function removeItem(kind: Kind, id: string): Promise<DeleteState> {
  if (!isKind(kind) || typeof id !== "string" || id === "") return { message: "Invalid request." };
  const label = KIND_LABELS[kind].singular;

  const item = await findItem(kind, id);
  if (!item) return { message: `This ${label} no longer exists.` };

  const usage = await countUsage(kind, id);
  if (usage > 0) {
    return { message: `Used by ${usage} workflow step${usage === 1 ? "" : "s"}. Remove it from those workflows first.` };
  }

  try {
    await deleteItem(kind, id);
  } catch (err) {
    if (knownError(err, "P2003")) return { message: `A workflow started using this ${label}. Remove it from there first.` };
    if (!knownError(err, "P2025")) throw err;
  }

  finish(kind, `Deleted ${item.name}`);
}
