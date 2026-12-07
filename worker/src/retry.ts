import prisma from "./utils/db";

export const MAX_ATTEMPTS = 3;

const BASE_DELAY_MS = 10_000;
const MAX_DELAY_MS = 5 * 60_000;
const RETRYABLE_STATUS = new Set([408, 425, 429]);
const RETRYABLE_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "EPIPE",
  "ENETUNREACH",
  "EHOSTUNREACH",
  "ECONNECTION",
  "ESOCKET",
]);

export class RetryableError extends Error {
  constructor(
    message: string,
    readonly retryAfterMs?: number,
  ) {
    super(message);
    this.name = "RetryableError";
  }
}

export const isRetryableStatus = (status: number) => RETRYABLE_STATUS.has(status) || status >= 500;

export function parseRetryAfter(value: string | undefined) {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? undefined : Math.max(0, date - Date.now());
}

export function isRetryable(err: unknown) {
  if (err instanceof RetryableError) return true;
  const { code, responseCode } = (err ?? {}) as { code?: unknown; responseCode?: unknown };
  if (typeof code === "string" && RETRYABLE_CODES.has(code)) return true;
  return typeof responseCode === "number" && responseCode >= 400 && responseCode < 500;
}

export function retryDelayMs(attempt: number, err: unknown) {
  const backoff = BASE_DELAY_MS * 3 ** (attempt - 1);
  const jittered = backoff + Math.random() * backoff * 0.2;
  const hinted = err instanceof RetryableError ? (err.retryAfterMs ?? 0) : 0;
  return Math.min(MAX_DELAY_MS, Math.max(jittered, hinted));
}

export const scheduleRetry = (workflowRunId: string, stage: number, attempt: number, delayMs: number) =>
  prisma.workflowRunOutbox.create({
    data: { workflowRunId, stage, attempt, availableAt: new Date(Date.now() + delayMs) },
  });
