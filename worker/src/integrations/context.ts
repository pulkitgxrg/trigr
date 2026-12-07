import { parse } from "../parser";
import { openIfSealed } from "../secrets";
import type { ActionContext } from "./types";

export function createActionContext(metadata: unknown, data: unknown, owner: string): ActionContext {
  const meta =
    metadata && typeof metadata === "object" && !Array.isArray(metadata) ? (metadata as Record<string, unknown>) : {};
  const field = (key: string) => {
    const value = meta[key];
    return typeof value === "string" ? value : "";
  };
  const fill = (template: string) => parse(template, data);
  return {
    data,
    field,
    fill,
    text: (key) => fill(field(key)),
    secret: (key) => openIfSealed(meta[key], owner),
  };
}

export function required(value: string, label: string) {
  if (!value.trim()) throw new Error(`${label} is missing`);
  return value;
}
