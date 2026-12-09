export type Kind = "action" | "trigger";

export type CatalogItem = {
  id: string;
  name: string;
  image: string;
  description: string;
};

export const KINDS: Kind[] = ["action", "trigger"];

export const KIND_LABELS: Record<
  Kind,
  { slug: string; plural: string; singular: string; example: string }
> = {
  action: {
    slug: "actions",
    plural: "Actions",
    singular: "action",
    example: "DiscordMessage",
  },
  trigger: {
    slug: "triggers",
    plural: "Triggers",
    singular: "trigger",
    example: "Webhook",
  },
};

export const kindPath = (kind: Kind) => `/${KIND_LABELS[kind].slug}`;

export const isKind = (value: unknown): value is Kind =>
  value === "action" || value === "trigger";

export const kindFromSlug = (slug: string) =>
  KINDS.find((kind) => KIND_LABELS[kind].slug === slug) ?? null;

const ICONS =
  "https://cdn.jsdelivr.net/npm/@tabler/icons@3.55.0/icons/outline/";

export const SUPPORTED: Record<Kind, CatalogItem[]> = {
  action: [
    {
      id: "send-email",
      name: "SendEmail",
      image: `${ICONS}mail.svg`,
      description: "Send an email",
    },
    {
      id: "discord-message",
      name: "DiscordMessage",
      image: `${ICONS}brand-discord.svg`,
      description: "Post to a Discord channel",
    },
    {
      id: "slack-message",
      name: "SlackMessage",
      image: `${ICONS}brand-slack.svg`,
      description: "Post to a Slack channel",
    },
    {
      id: "http-request",
      name: "HttpRequest",
      image: `${ICONS}world-www.svg`,
      description: "Call any API over HTTP",
    },
    {
      id: "filter",
      name: "Filter",
      image: `${ICONS}filter.svg`,
      description: "Continue only when a condition matches",
    },
    {
      id: "teams-message",
      name: "TeamsMessage",
      image: `${ICONS}brand-teams.svg`,
      description: "Post to a Teams channel",
    },
    {
      id: "google-chat-message",
      name: "GoogleChatMessage",
      image: `${ICONS}brand-google.svg`,
      description: "Post to a Google Chat space",
    },
    {
      id: "telegram-message",
      name: "TelegramMessage",
      image: `${ICONS}brand-telegram.svg`,
      description: "Message through a Telegram bot",
    },
    {
      id: "ai-step",
      name: "AiStep",
      image: `${ICONS}sparkles.svg`,
      description: "Ask an AI model",
    },
    {
      id: "ntfy-message",
      name: "NtfyMessage",
      image: `${ICONS}bell.svg`,
      description: "Push a notification with ntfy",
    },
  ],
  trigger: [
    {
      id: "webhook",
      name: "Webhook",
      image: `${ICONS}webhook.svg`,
      description: "Catch a webhook request",
    },
  ],
};

export const isSupported = (kind: Kind, name: string) =>
  SUPPORTED[kind].some(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );
