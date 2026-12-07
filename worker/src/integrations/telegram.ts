import { httpError, postJson, truncate, type HttpResult } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

const TELEGRAM_LIMIT = 4096;
const BOT_TOKEN = /^\d{5,}:[A-Za-z0-9_-]{30,}$/;
const CHAT_ID = /^(-?\d{1,20}|@[A-Za-z][A-Za-z0-9_]{3,31})$/;

function telegramError(result: HttpResult) {
  let description = "";
  let retryAfter = result.retryAfter;

  try {
    const parsed = JSON.parse(result.body);
    description = String(parsed?.description ?? "");
    retryAfter ??= parsed?.parameters?.retry_after?.toString();
  } catch {}

  const message = `Telegram responded with ${result.status}${description ? `: ${description.slice(0, 300)}` : ""}`;
  return httpError(message, { ...result, retryAfter });
}

export async function sendTelegramMessage(botToken: string, chatId: string, message: string) {
  const token = botToken.trim();
  const chat = chatId.trim();
  
  if (!BOT_TOKEN.test(token)) throw new Error("That doesn't look like a Telegram bot token");
  
  if (!CHAT_ID.test(chat)) {
    throw new Error("Chat ID must be a number like 123456789 or -1001234567890, or a channel name like @mychannel");
  }
  
  if (!message.trim()) throw new Error("Telegram message is empty");
  
  const result = await postJson(new URL(`https://api.telegram.org/bot${token}/sendMessage`), {
    chat_id: chat,
    text: truncate(message, TELEGRAM_LIMIT),
    disable_web_page_preview: true,
  });
  
  if (result.status < 200 || result.status >= 300) throw telegramError(result);
}

export const telegramAction: ActionHandler = async (ctx) => {
  const botToken = required(await ctx.secret("telegramBotToken"), "Telegram bot token");
  const chatId = required(ctx.text("chatId"), "Chat ID");
  
  await sendTelegramMessage(botToken, chatId, required(ctx.text("message"), "Message"));
  
  return { summary: `Message sent to Telegram chat ${chatId.trim()}` };
};
