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
  SendSol: [
    { key: "to", label: "Recipient address", type: "text", placeholder: "Wallet address" },
    { key: "amount", label: "Amount (SOL)", type: "number", placeholder: "0.00" },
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
  SendEmail: "Send an email",
  SendSol: "Transfer SOL to a wallet",
  DiscordMessage: "Post a message to a Discord channel",
  SlackMessage: "Post a message to a Slack channel",
  HttpRequest: "Call any API over HTTP",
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
