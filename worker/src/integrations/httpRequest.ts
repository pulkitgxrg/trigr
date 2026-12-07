import { expectOk, parseUrl, request } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

export const HTTP_METHODS = ["POST", "GET", "PUT", "PATCH", "DELETE"] as const;

export function parseHeaders(raw: string): Record<string, string> {
  if (!raw.trim()) return {};
  
  let parsed: unknown;
  
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Headers must be a JSON object, like {"Authorization": "Bearer ..."}');
  }
  
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Headers must be a JSON object");
  }
  
  const headers: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(key)) throw new Error(`Invalid header name: ${key}`);
    if (["host", "content-length", "transfer-encoding", "connection"].includes(key.toLowerCase())) continue;
    headers[key] = String(value);
  }
  
  return headers;
}

export async function sendHttpRequest(options: {
  url: string;
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}) {
  const url = parseUrl(options.url);
  const method = (options.method || "POST").toUpperCase();
  
  if (!(HTTP_METHODS as readonly string[]).includes(method)) {
    throw new Error(`Unsupported HTTP method: ${method}`);
  }
  
  const headers: Record<string, string> = { "User-Agent": "Trigr-Workflow/1.0", ...options.headers };
  const sendBody = method !== "GET" && options.body !== undefined && options.body !== "";
  
  if (sendBody && !Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) {
    let isJson = false;
    try {
      JSON.parse(options.body!);
      isJson = true;
    } catch {}
  
    headers["Content-Type"] = isJson ? "application/json" : "text/plain; charset=utf-8";
  }
  
  const result = await request(url, method, headers, sendBody ? options.body : undefined);
  
  expectOk(`${method} ${url.host}`, result);
  return result.status;
}

export const httpRequestAction: ActionHandler = async (ctx) => {
  const url = required(ctx.text("url"), "URL");
  const method = (ctx.field("method") || "POST").toUpperCase();
  const headers = Object.fromEntries(
    Object.entries(parseHeaders(await ctx.secret("httpHeaders"))).map(([name, value]) => [name, ctx.fill(value)]),
  );
  
  const status = await sendHttpRequest({ url, method, headers, body: ctx.text("body") });
  return { summary: `${method} ${new URL(url).host} returned ${status}` };
};
