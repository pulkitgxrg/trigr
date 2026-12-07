import {
  IconBrandDiscord,
  IconBrandGoogle,
  IconBrandSlack,
  IconBrandTeams,
  IconBrandTelegram,
  IconFilter,
  IconMail,
  IconWebhook,
  IconWorldWww,
} from "@tabler/icons-react"
import { APP_NAME, TINT } from "./constants"

export const NAV_LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#builder", label: "Builder" },
  { href: "#integrations", label: "Integrations" },
] as const

export const STACK = ["Next.js", "Express", "PostgreSQL", "Prisma", "Kafka", "Cloudflare Workers"] as const

export const HUB_INPUTS = [
  { y: 70, title: "Webhook received", sub: "POST /hooks/catch", active: true },
  { y: 180, title: "Payload stored", sub: "Run + outbox row", active: false },
  { y: 290, title: "Queued on Kafka", sub: "On a Kafka topic", active: false },
] as const

export const HUB_OUTPUTS = [
  { y: 70, title: "Send email", sub: "To any address", active: true },
  { y: 180, title: "Post to Slack", sub: "Or Discord, or any API", active: true },
  { y: 290, title: "Next action", sub: "Runs after the last", active: false },
] as const

export const MOBILE_FLOW = ["Webhook received", `${APP_NAME} queues the run`, "Send email", "Post to Slack"] as const

export const HOW_IT_WORKS = [
  {
    kicker: "01 / Catch",
    title: "A webhook arrives",
    body: "Each workflow gets its own URL. The hooks service records the run and its payload in one transaction, so a run is never half-recorded between services.",
  },
  {
    kicker: "02 / Queue",
    title: "The run is queued",
    body: "The processor moves new runs from the outbox table onto Kafka. Delivery is decoupled from the request that triggered it.",
  },
  {
    kicker: "03 / Execute",
    title: "Actions run in order",
    body: "The worker runs one step at a time - send the email, then post to Slack - and only moves on once a step succeeds.",
  },
  {
    kicker: "04 / Template",
    title: "Payload fields flow through",
    body: "Write {comment.email} or {order.total} in a step and the worker fills it from the webhook body at run time.",
  },
] as const

export const INTEGRATIONS = [
  { icon: IconWebhook, name: "Webhooks", role: "Trigger", body: "Start a workflow from any service that can send a POST request.", bg: TINT.rose.bg },
  { icon: IconMail, name: "Email", role: "Action", body: "Send from Trigr or your own SMTP account, with fields from the payload.", bg: TINT.sky.bg },
  { icon: IconBrandDiscord, name: "Discord", role: "Action", body: "Post a message to a channel through its webhook URL.", bg: TINT.lavender.bg },
  { icon: IconBrandSlack, name: "Slack", role: "Action", body: "Post to a channel with an incoming webhook.", bg: TINT.mint.bg },
  { icon: IconWorldWww, name: "HTTP request", role: "Action", body: "Call any public API with your own method, headers and body.", bg: TINT.peach.bg },
  { icon: IconFilter, name: "Filter", role: "Logic", body: "Stop a run unless a field matches, like orders over $50.", bg: TINT.peach.bg },
  { icon: IconBrandTeams, name: "Microsoft Teams", role: "Action", body: "Post to a channel through a Teams Workflows webhook.", bg: TINT.lavender.bg },
  { icon: IconBrandGoogle, name: "Google Chat", role: "Action", body: "Post to a space through its incoming webhook.", bg: TINT.mint.bg },
  { icon: IconBrandTelegram, name: "Telegram", role: "Action", body: "Send a message to a chat or channel through your bot.", bg: TINT.sky.bg },
] as const

export const HERO_STEPS = [
  { icon: IconWebhook, bg: TINT.rose.bg, running: "Catching", done: "Caught", status: "Catching webhook…" },
  { icon: IconMail, bg: TINT.sky.bg, running: "Emailing", done: "Emailed", status: "Sending email…" },
  { icon: IconBrandSlack, bg: TINT.mint.bg, running: "Posting", done: "Posted", status: "Posting to #orders…" },
] as const

export const HERO_FINISHED_STATUS = "Posted to #orders"

export const BUILDER_NODES = [
  { icon: IconWebhook, x: 120, y: 110, title: "Webhook", sub: "Trigger", bg: TINT.rose.bg, selected: false },
  { icon: IconMail, x: 342, y: 190, title: "Send Email", sub: "Send an email", bg: "", selected: true },
  { icon: IconBrandSlack, x: 562, y: 110, title: "Slack Message", sub: "Post to Slack", bg: TINT.mint.bg, selected: false },
] as const

export const AUTH_PANEL_STEPS = [
  { icon: IconWebhook, title: "Webhook received", sub: "POST /hooks/catch", done: true },
  { icon: IconMail, title: "Send email", sub: "To {customer.email}", done: true },
  { icon: IconBrandSlack, title: "Post to Slack", sub: "To #orders", done: false },
] as const
