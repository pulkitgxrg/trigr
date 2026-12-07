import { expectOk, parseUrl, postJson, truncate } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

const GOOGLE_CHAT_LIMIT = 4096;

export async function sendGoogleChatMessage(webhookUrl: string, message: string) {
  const url = parseUrl(webhookUrl);
  
  if (url.protocol !== "https:" || url.hostname !== "chat.googleapis.com" || !url.pathname.startsWith("/v1/spaces/")) {
    throw new Error("That doesn't look like a Google Chat webhook URL");
  }
  
  if (!message.trim()) throw new Error("Google Chat message is empty");
  const result = await postJson(url, { text: truncate(message, GOOGLE_CHAT_LIMIT) }, "application/json; charset=UTF-8");
  
  expectOk("Google Chat", result);
}

export const googleChatAction: ActionHandler = async (ctx) => {
  const webhookUrl = required(await ctx.secret("googleChatWebhookUrl"), "Google Chat webhook URL");
  
  await sendGoogleChatMessage(webhookUrl, required(ctx.text("message"), "Message"));
  
  return { summary: "Message posted to Google Chat" };
};
