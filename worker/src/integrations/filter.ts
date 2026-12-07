import { resolve } from "../parser";
import type { ActionHandler } from "./types";

export const FILTER_OPERATORS = [
  "equals",
  "does not equal",
  "contains",
  "does not contain",
  "is greater than",
  "is less than",
  "exists",
  "does not exist",
] as const;

type Operator = (typeof FILTER_OPERATORS)[number];

const PATH = /^[A-Za-z0-9_$-]+(?:\.[A-Za-z0-9_$-]+)*$/;
const SHOWN_LIMIT = 60;

const asText = (value: unknown) =>
  value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);

const asNumber = (value: unknown) => {
  if (typeof value === "number") return value;
  if (typeof value !== "string" || value.trim() === "") return NaN;
  return Number(value.trim());
};

const clip = (text: string) => (text.length > SHOWN_LIMIT ? `${text.slice(0, SHOWN_LIMIT - 1)}…` : text);

export function fieldPath(raw: string) {
  const path = raw.trim().replace(/^\{\s*/, "").replace(/\s*\}$/, "");
  if (!PATH.test(path)) throw new Error("Filter field must be a path like order.total or {order.total}");
  return path;
}

function matches(operator: Operator, actual: unknown, target: string) {
  const text = asText(actual);
  const exists = text !== "";
  switch (operator) {
    case "exists":
      return exists;
    case "does not exist":
      return !exists;
    case "equals":
    case "does not equal": {
      const a = asNumber(actual);
      const b = asNumber(target);
      const same = Number.isFinite(a) && Number.isFinite(b) ? a === b : text.trim().toLowerCase() === target.toLowerCase();
      return operator === "equals" ? same : !same;
    }
    case "contains":
    case "does not contain": {
      const found = text.toLowerCase().includes(target.toLowerCase());
      return operator === "contains" ? found : !found;
    }
    case "is greater than":
    case "is less than": {
      const a = asNumber(actual);
      const b = asNumber(target);
      if (!Number.isFinite(b)) throw new Error(`"${target}" is not a number, so it can't be compared`);
      return Number.isFinite(a) && (operator === "is greater than" ? a > b : a < b);
    }
  }
}

export function evaluateFilter(rawField: string, rawOperator: string, expected: string, data: unknown) {
  const path = fieldPath(rawField);
  const operator = (rawOperator || "equals") as Operator;
  if (!FILTER_OPERATORS.includes(operator)) throw new Error(`Unknown filter condition: ${rawOperator}`);

  const actual = resolve(data, path);
  const target = expected.trim();
  const passed = matches(operator, actual, target);

  const shown = asText(actual) === "" ? "missing" : clip(asText(actual));
  const condition = operator === "exists" || operator === "does not exist" ? operator : `${operator} ${target}`;
  return { passed, summary: `${path} (${shown}) ${condition}: ${passed ? "continued" : "stopped here"}` };
}

export const filterAction: ActionHandler = async (ctx) => {
  const { passed, summary } = evaluateFilter(ctx.field("field"), ctx.field("operator"), ctx.field("value"), ctx.data);
  return { summary, stop: !passed };
};
