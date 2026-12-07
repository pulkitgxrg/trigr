import { expectOk, parseUrl, postJson, truncate } from "./network";
import { required } from "./context";
import type { ActionHandler } from "./types";

const TEAMS_LIMIT = 28_000;
const TEAMS_HOST_SUFFIXES = [".environment.api.powerplatform.com", ".logic.azure.com", ".webhook.office.com"];

const adaptiveCard = (text: string) => ({
  type: "message",
  attachments: [
    {
      contentType: "application/vnd.microsoft.card.adaptive",
      contentUrl: null,
      content: {
        $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
        type: "AdaptiveCard",
        version: "1.4",
        body: [{ type: "TextBlock", text, wrap: true }],
      },
    },
  ],
});

export async function sendTeamsMessage(webhookUrl: string, message: string) {
  const url = parseUrl(webhookUrl);
  
  if (url.protocol !== "https:" || !TEAMS_HOST_SUFFIXES.some((suffix) => url.hostname.endsWith(suffix))) {
    throw new Error("That doesn't look like a Microsoft Teams Workflows webhook URL");
  }
  
  if (!message.trim()) throw new Error("Teams message is empty");
  expectOk("Teams", await postJson(url, adaptiveCard(truncate(message, TEAMS_LIMIT))));
}

export const teamsAction: ActionHandler = async (ctx) => {
  const webhookUrl = required(await ctx.secret("teamsWebhookUrl"), "Teams webhook URL");
  
  await sendTeamsMessage(webhookUrl, required(ctx.text("message"), "Message"));
  
  return { summary: "Message posted to Teams" };
};
