import { expectOk, parseUrl, postJson, truncate } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

const DISCORD_LIMIT = 2000;
const DISCORD_HOSTS = ["discord.com", "discordapp.com", "ptb.discord.com", "canary.discord.com"];

export async function sendDiscordMessage(webhookUrl: string, message: string) {
  const url = parseUrl(webhookUrl);

  if (url.protocol !== "https:" || !DISCORD_HOSTS.includes(url.hostname) || !url.pathname.startsWith("/api/webhooks/")) {
    throw new Error("That doesn't look like a Discord webhook URL");
  }

  if (!message.trim()) throw new Error("Discord message is empty");
  const result = await postJson(url, { content: truncate(message, DISCORD_LIMIT), allowed_mentions: { parse: [] } });
  
  expectOk("Discord", result);
}

export const discordAction: ActionHandler = async (ctx) => {
  const webhookUrl = required(await ctx.secret("discordWebhookUrl"), "Discord webhook URL");
  await sendDiscordMessage(webhookUrl, required(ctx.text("message"), "Message"));
  return { summary: "Message posted to Discord" };
};
