import type { AvailableApp, Point, StepField, StepType } from "./types"

export const NODE_SIZE = 136
export const CANVAS_W = 3200
export const CANVAS_H = 2200
export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 1.5
export const DRAG_THRESHOLD = 3

const CONNECTOR_GAP = 14
const MIN_CURVE = 40

export const ACTION_FIELDS: Record<string, StepField[]> = {
  AiStep: [
    {
      key: "provider",
      label: "Provider",
      type: "select",
      placeholder: "",
      options: ["Anthropic", "OpenAI", "Gemini", "Groq"],
    },
    {
      key: "model",
      label: "Model",
      type: "text",
      placeholder: "claude-opus-5-5",
      hint: "The model ID from your provider's docs, like claude-opus-5-5, gpt-4.1, gemini-3.6-flash or openai/gpt-oss-120b.",
      monospace: true,
    },
    {
      key: "aiApiKey",
      label: "API key",
      type: "password",
      placeholder: "Your provider API key",
      hint: "Billed to your own account with that provider. Stored encrypted.",
      secret: true,
      monospace: true,
    },
    {
      key: "prompt",
      label: "Prompt",
      type: "textarea",
      placeholder: "Summarize this email in two sentences: {email.body}",
      hint: "Use {field} for webhook data, or {step2.output} for an earlier step's answer.",
    },
    {
      key: "instructions",
      label: "Instructions",
      type: "textarea",
      placeholder: "Reply with only the summary.",
      hint: "Optional. Sent as the system prompt. Ask for JSON to read fields later, like {step3.output.category}.",
    },
  ],
  SendEmail: [
    { key: "email", label: "Recipient", type: "email", placeholder: "name@company.com" },
    { key: "body", label: "Body", type: "textarea", placeholder: "Write the email body..." },
    {
      key: "smtpUser",
      label: "Send from (SMTP email)",
      type: "email",
      placeholder: "you@gmail.com",
      hint: "Optional. Leave blank to send from Trigr's address.",
    },
    {
      key: "smtpPassword",
      label: "SMTP password",
      type: "password",
      placeholder: "App password",
      secret: true,
      hint: "For Gmail, use an app password, not your account password. It's stored encrypted.",
    },
    {
      key: "smtpHost",
      label: "SMTP host",
      type: "text",
      placeholder: "smtp.gmail.com",
      hint: "Optional. Defaults to Gmail. Port 587 is used.",
    },
  ],
  DiscordMessage: [
    {
      key: "discordWebhookUrl",
      label: "Discord webhook URL",
      type: "url",
      placeholder: "https://discord.com/api/webhooks/...",
      hint: "In Discord: Channel settings → Integrations → Webhooks → Copy URL. Stored encrypted.",
      secret: true,
    },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New signup: {user.email}",
      hint: "Use {field} to insert data from the webhook. Up to 2,000 characters.",
    },
  ],
  SlackMessage: [
    {
      key: "slackWebhookUrl",
      label: "Slack webhook URL",
      type: "url",
      placeholder: "https://hooks.slack.com/services/...",
      hint: "Create an Incoming Webhook in your Slack app settings and copy its URL. Stored encrypted.",
      secret: true,
    },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New signup: {user.email}",
      hint: "Use {field} to insert data from the webhook.",
    },
  ],
  Filter: [
    {
      key: "field",
      label: "Field",
      type: "text",
      placeholder: "order.total",
      hint: "The webhook field to check, like order.total or user.email.",
      monospace: true,
    },
    {
      key: "operator",
      label: "Condition",
      type: "select",
      placeholder: "",
      options: [
        "equals",
        "does not equal",
        "contains",
        "does not contain",
        "is greater than",
        "is less than",
        "exists",
        "does not exist",
      ],
    },
    {
      key: "value",
      label: "Value",
      type: "text",
      placeholder: "50",
      hint: "Not used for exists and does not exist. Text matches ignore upper and lower case. If the condition fails, the run stops here.",
    },
  ],
  TeamsMessage: [
    {
      key: "teamsWebhookUrl",
      label: "Teams webhook URL",
      type: "url",
      placeholder: "https://....environment.api.powerplatform.com/...",
      hint: "In Teams: channel ••• → Workflows → \"Post to a channel when a webhook request is received\" → copy the URL. Stored encrypted.",
      secret: true,
    },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New order {order.id} from {user.email}",
      hint: "Use {field} to insert data from the webhook.",
    },
  ],
  GoogleChatMessage: [
    {
      key: "googleChatWebhookUrl",
      label: "Google Chat webhook URL",
      type: "url",
      placeholder: "https://chat.googleapis.com/v1/spaces/...",
      hint: "In Google Chat: open the space → Apps & integrations → Webhooks → Add, then copy the URL. Stored encrypted.",
      secret: true,
    },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New order {order.id} from {user.email}",
      hint: "Use {field} to insert data from the webhook. Up to 4,096 characters.",
    },
  ],
  NtfyMessage: [
    {
      key: "ntfyTopic",
      label: "Topic",
      type: "password",
      placeholder: "trigr-orders-x7k2q9",
      hint: "Anyone who knows the topic can read it, so pick something hard to guess. Letters, digits, - and _. Stored encrypted.",
      secret: true,
      monospace: true,
    },
    { key: "title", label: "Title", type: "text", placeholder: "Order {order.id}", hint: "Optional." },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New order from {user.email}",
      hint: "Use {field} to insert data from the webhook.",
    },
    {
      key: "priority",
      label: "Priority",
      type: "select",
      placeholder: "",
      options: ["default", "min", "low", "high", "urgent"],
    },
    {
      key: "ntfyServer",
      label: "Server",
      type: "url",
      placeholder: "https://ntfy.sh",
      hint: "Optional. Leave blank for ntfy.sh, or enter your self-hosted server.",
    },
    {
      key: "ntfyToken",
      label: "Access token",
      type: "password",
      placeholder: "tk_...",
      hint: "Optional. Only needed for protected topics. Stored encrypted.",
      secret: true,
      monospace: true,
    },
  ],
  TelegramMessage: [
    {
      key: "telegramBotToken",
      label: "Bot token",
      type: "password",
      placeholder: "123456789:AA...",
      hint: "Create a bot with @BotFather and paste the token it gives you. Stored encrypted.",
      secret: true,
      monospace: true,
    },
    {
      key: "chatId",
      label: "Chat ID",
      type: "text",
      placeholder: "123456789 or @mychannel",
      hint: "Message your bot first, then open api.telegram.org/bot<token>/getUpdates to find your chat ID. Group IDs start with -.",
      monospace: true,
    },
    {
      key: "message",
      label: "Message",
      type: "textarea",
      placeholder: "New order {order.id} from {user.email}",
      hint: "Use {field} to insert data from the webhook. Up to 4,096 characters.",
    },
  ],
  HttpRequest: [
    {
      key: "method",
      label: "Method",
      type: "select",
      placeholder: "",
      options: ["POST", "GET", "PUT", "PATCH", "DELETE"],
    },
    {
      key: "url",
      label: "URL",
      type: "url",
      placeholder: "https://api.example.com/endpoint",
      hint: "Public http or https URLs only. Use {field} to insert webhook data.",
    },
    {
      key: "httpHeaders",
      label: "Headers (JSON)",
      type: "textarea",
      placeholder: '{"Authorization": "Bearer ..."}',
      hint: "Optional. Stored encrypted, so saved headers stay hidden. Type to replace them all.",
      secret: true,
      monospace: true,
    },
    {
      key: "body",
      label: "Body",
      type: "textarea",
      placeholder: '{"email": "{user.email}"}',
      hint: "Optional. Not sent for GET. JSON bodies get a JSON content type automatically.",
      monospace: true,
    },
  ],
}

const DESCRIPTIONS: Record<string, string> = {
  AiStep: "Summarize, classify, translate or extract with an AI model",
  SendEmail: "Send an email",
  DiscordMessage: "Post a message to a Discord channel",
  SlackMessage: "Post a message to a Slack channel",
  HttpRequest: "Call any API over HTTP",
  Filter: "Only continue when a condition matches",
  TeamsMessage: "Post a message to a Teams channel",
  GoogleChatMessage: "Post a message to a Google Chat space",
  TelegramMessage: "Send a message through your Telegram bot",
  NtfyMessage: "Push a notification to your phone with ntfy",
  Webhook: "Catch a webhook request",
}

export const describe = (app: AvailableApp, type: StepType) =>
  DESCRIPTIONS[app.name] ?? (type === "trigger" ? "Starts the workflow" : "Runs a step")

export const autoPosition = (index: number): Point => ({
  x: 160 + index * 200,
  y: 160 + (index % 2 === 1 ? 170 : 0),
})

export function connectorPath(a: Point, b: Point) {
  const half = NODE_SIZE / 2
  const ac = { x: a.x + half, y: a.y + half }
  const bc = { x: b.x + half, y: b.y + half }
  const dx = bc.x - ac.x
  const dy = bc.y - ac.y
  const reach = half + CONNECTOR_GAP

  let p0: Point, p3: Point, c1: Point, c2: Point
  if (Math.abs(dx) >= Math.abs(dy)) {
    const s = Math.sign(dx) || 1
    p0 = { x: ac.x + s * reach, y: ac.y }
    p3 = { x: bc.x - s * reach, y: bc.y }
    const k = Math.max(MIN_CURVE, Math.abs(p3.x - p0.x) / 2)
    c1 = { x: p0.x + s * k, y: p0.y }
    c2 = { x: p3.x - s * k, y: p3.y }
  } else {
    const s = Math.sign(dy) || 1
    p0 = { x: ac.x, y: ac.y + s * reach }
    p3 = { x: bc.x, y: bc.y - s * reach }
    const k = Math.max(MIN_CURVE, Math.abs(p3.y - p0.y) / 2)
    c1 = { x: p0.x, y: p0.y + s * k }
    c2 = { x: p3.x, y: p3.y - s * k }
  }

  return {
    d: `M ${p0.x} ${p0.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p3.x} ${p3.y}`,
    mid: {
      x: 0.125 * p0.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * p3.x,
      y: 0.125 * p0.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * p3.y,
    },
  }
}

export const markerId = (stroke: string) => `arrow-${stroke.slice(1)}`
