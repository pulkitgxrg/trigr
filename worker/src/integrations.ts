import { discordAction } from "./integrations/discord";
import { emailAction } from "./integrations/email";
import { filterAction } from "./integrations/filter";
import { googleChatAction } from "./integrations/googleChat";
import { httpRequestAction } from "./integrations/httpRequest";
import { slackAction } from "./integrations/slack";
import { teamsAction } from "./integrations/teams";
import { telegramAction } from "./integrations/telegram";
import type { ActionHandler } from "./integrations/types";

export { sendDiscordMessage } from "./integrations/discord";
export { sendEmail, type SmtpCredentials } from "./integrations/email";
export { evaluateFilter, FILTER_OPERATORS } from "./integrations/filter";
export { sendGoogleChatMessage } from "./integrations/googleChat";
export { HTTP_METHODS, parseHeaders, sendHttpRequest } from "./integrations/httpRequest";
export { isBlockedAddress } from "./integrations/network";
export { sendSlackMessage } from "./integrations/slack";
export { sendTeamsMessage } from "./integrations/teams";
export { sendTelegramMessage } from "./integrations/telegram";
export { createActionContext } from "./integrations/context";
export type { ActionContext, ActionHandler, ActionResult } from "./integrations/types";

export const ACTIONS: Record<string, ActionHandler> = {
  SendEmail: emailAction,
  DiscordMessage: discordAction,
  SlackMessage: slackAction,
  HttpRequest: httpRequestAction,
  TeamsMessage: teamsAction,
  GoogleChatMessage: googleChatAction,
  TelegramMessage: telegramAction,
  Filter: filterAction,
};
