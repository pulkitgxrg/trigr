import { parse } from "../parser";
import { openIfSealed } from "../secrets";

export type ActionContext = {
  data: unknown;
  field: (key: string) => string;
  fill: (template: string) => string;
  text: (key: string) => string;
  secret: (key: string) => Promise<string>;
};

export type ActionResult = { summary: string; stop?: boolean };

export type ActionHandler = (ctx: ActionContext) => Promise<ActionResult>;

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
