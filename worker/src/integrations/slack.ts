import { expectOk, parseUrl, postJson } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

export async function sendSlackMessage(webhookUrl: string, message: string) {
  const url = parseUrl(webhookUrl);
  
  if (url.protocol !== "https:" || url.hostname !== "hooks.slack.com" || !url.pathname.startsWith("/services/")) {
    throw new Error("That doesn't look like a Slack incoming webhook URL");
  }
  
  if (!message.trim()) throw new Error("Slack message is empty");
  expectOk("Slack", await postJson(url, { text: message }));
}

export const slackAction: ActionHandler = async (ctx) => {
  const webhookUrl = required(await ctx.secret("slackWebhookUrl"), "Slack webhook URL");
  
  await sendSlackMessage(webhookUrl, required(ctx.text("message"), "Message"));
  
  return { summary: "Message posted to Slack" };
};
