import { required } from "./context";
import { expectOk, parseUrl, postJson } from "./network";
import type { ActionHandler } from "./types";

const DEFAULT_SERVER = "https://ntfy.sh";
const MESSAGE_BYTES = 4096;
const TITLE_BYTES = 256;
const TOPIC = /^[-_A-Za-z0-9]{1,64}$/;
const TOKEN = /^tk_[A-Za-z0-9]{20,}$/;

export const NTFY_PRIORITIES = { min: 1, low: 2, default: 3, high: 4, urgent: 5 } as const;

type Priority = keyof typeof NTFY_PRIORITIES;

export type NtfyMessage = {
  server?: string;
  topic: string;
  message: string;
  title?: string;
  priority?: string;
  token?: string;
};

function truncateBytes(text: string, limit: number) {
  if (Buffer.byteLength(text) <= limit) return text;
  
  let cut = text;
  while (Buffer.byteLength(`${cut}…`) > limit) cut = cut.slice(0, -1);
  
  return `${cut}…`;
}

function serverRoot(raw: string | undefined) {
  const url = parseUrl(raw?.trim() || DEFAULT_SERVER);
  
  if (url.search || url.hash) {
    throw new Error("The ntfy server URL can't have a query string");
  }

  url.pathname = url.pathname.endsWith("/") ? url.pathname : `${url.pathname}/`;
  
  return url;
}

export async function sendNtfyMessage({ server, topic, message, title, priority, token }: NtfyMessage) {
  const url = serverRoot(server);
  const topicName = topic.trim();
  
  if (!TOPIC.test(topicName)) {
    throw new Error("ntfy topics use only letters, digits, - and _ (up to 64 characters)");
  }
  
  if (!message.trim()) {
    throw new Error("ntfy message is empty");
  }
  
  const level = (priority?.trim() || "default") as Priority;
  if (!(level in NTFY_PRIORITIES)) {
    throw new Error(`Unknown ntfy priority: ${priority}`);
  }

  const accessToken = token?.trim();
  if (accessToken && !TOKEN.test(accessToken)) {
    throw new Error("ntfy access tokens look like tk_ followed by letters and digits");
  }

  const payload = {
    topic: topicName,
    message: truncateBytes(message, MESSAGE_BYTES),
    priority: NTFY_PRIORITIES[level],
    ...(title?.trim() ? { title: truncateBytes(title.trim(), TITLE_BYTES) } : {}),
  };
  
  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;
  
  expectOk("ntfy", await postJson(url, payload, "application/json", headers));
  
  return url.host;
}

export const ntfyAction: ActionHandler = async (ctx) => {
  const host = await sendNtfyMessage({
    server: ctx.field("ntfyServer"),
    topic: required(await ctx.secret("ntfyTopic"), "ntfy topic"),
    message: required(ctx.text("message"), "Message"),
    title: ctx.text("title"),
    priority: ctx.field("priority"),
    token: await ctx.secret("ntfyToken"),
  });

  return { summary: `Notification sent through ${host}` };
};
