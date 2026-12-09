import Anthropic from "@anthropic-ai/sdk";
import { RetryableError, parseRetryAfter } from "../retry";
import { required } from "./context";
import { expectOk, postJson, truncate } from "./network";
import type { ActionHandler } from "./types";

export const AI_PROVIDERS = ["Anthropic", "OpenAI", "Gemini", "Groq"] as const;

type Provider = (typeof AI_PROVIDERS)[number];

export type AiRequest = {
  provider: string;
  model: string;
  apiKey: string;
  instructions?: string;
  prompt: string;
};

const TIMEOUT_MS = 120_000;
const ANTHROPIC_MAX_TOKENS = 16_000;
const OUTPUT_LIMIT = 20_000;
const PREVIEW_LIMIT = 300;
const FALLBACK_MODELS = new Set([
  "claude-fable-5-2",
  "claude-fable-5-1",
  "claude-opus-5-5",
  "claude-opus-5",
  "claude-sonnet-5-5",
]);
const OPENAI_COMPATIBLE: Record<"OpenAI" | "Groq", string> = {
  OpenAI: "https://api.openai.com/v1/chat/completions",
  Groq: "https://api.groq.com/openai/v1/chat/completions",
};

const isProvider = (value: string): value is Provider =>
  (AI_PROVIDERS as readonly string[]).includes(value);

function anthropicError(err: unknown) {
  if (err instanceof Anthropic.APIConnectionError)
    return new RetryableError(`Anthropic could not be reached: ${err.message}`);
  if (
    err instanceof Anthropic.RateLimitError ||
    err instanceof Anthropic.InternalServerError
  ) {
    return new RetryableError(
      `Anthropic responded with ${err.status}: ${err.message}`,
      parseRetryAfter(err.headers?.get("retry-after") ?? undefined),
    );
  }
  if (err instanceof Anthropic.AuthenticationError)
    return new Error("Anthropic rejected the API key");
  if (err instanceof Anthropic.NotFoundError)
    return new Error(`Anthropic doesn't know this model: ${err.message}`);
  if (err instanceof Anthropic.APIError) {
    const status = err.status ?? 0;
    const message = `Anthropic responded with ${status}: ${err.message}`;
    return status === 408 || status === 409 || status >= 500
      ? new RetryableError(message)
      : new Error(message);
  }
  return err;
}

async function askAnthropic({
  model,
  apiKey,
  instructions,
  prompt,
}: AiRequest) {
  const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
  const fallbacks = FALLBACK_MODELS.has(model);
  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await client.beta.messages.create({
      model,
      max_tokens: ANTHROPIC_MAX_TOKENS,
      ...(instructions ? { system: instructions } : {}),
      messages: [{ role: "user", content: prompt }],
      ...(fallbacks
        ? {
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const,
          }
        : {}),
    });
  } catch (err) {
    throw anthropicError(err);
  }
  if (response.stop_reason === "refusal") {
    const reason = response.stop_details?.explanation;
    throw new Error(
      `${model} declined this prompt${reason ? `: ${reason}` : ""}`,
    );
  }
  return response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("");
}

async function askOpenAiCompatible(
  provider: "OpenAI" | "Groq",
  { model, apiKey, instructions, prompt }: AiRequest,
) {
  const messages = [
    ...(instructions ? [{ role: "system", content: instructions }] : []),
    { role: "user", content: prompt },
  ];
  const result = await postJson(
    new URL(OPENAI_COMPATIBLE[provider]),
    { model, messages },
    "application/json",
    { Authorization: `Bearer ${apiKey}` },
    TIMEOUT_MS,
  );
  expectOk(provider, result);
  const body = JSON.parse(result.body) as {
    choices?: {
      message?: { content?: string | null; refusal?: string | null };
    }[];
  };
  const message = body.choices?.[0]?.message;
  if (message?.refusal)
    throw new Error(`${model} declined this prompt: ${message.refusal}`);
  return message?.content ?? "";
}

async function askGemini({ model, apiKey, instructions, prompt }: AiRequest) {
  const url = new URL(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
  );
  const payload = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    ...(instructions
      ? { systemInstruction: { parts: [{ text: instructions }] } }
      : {}),
  };
  const result = await postJson(
    url,
    payload,
    "application/json",
    { "x-goog-api-key": apiKey },
    TIMEOUT_MS,
  );
  expectOk("Gemini", result);
  const body = JSON.parse(result.body) as {
    promptFeedback?: { blockReason?: string };
    candidates?: {
      finishReason?: string;
      content?: { parts?: { text?: string; thought?: boolean }[] };
    }[];
  };
  if (body.promptFeedback?.blockReason)
    throw new Error(
      `Gemini blocked this prompt (${body.promptFeedback.blockReason})`,
    );
  const candidate = body.candidates?.[0];
  const text = (candidate?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
    .join("");
  if (!text && candidate?.finishReason && candidate.finishReason !== "STOP") {
    throw new Error(
      `Gemini stopped without an answer (${candidate.finishReason})`,
    );
  }
  return text;
}

export async function askAi(request: AiRequest) {
  const provider = request.provider.trim() || "Anthropic";
  if (!isProvider(provider))
    throw new Error(`Unknown AI provider: ${request.provider}`);
  const model = request.model.trim();
  const ask = {
    ...request,
    provider,
    model,
    instructions: request.instructions?.trim(),
  };
  const text =
    provider === "Anthropic"
      ? await askAnthropic(ask)
      : provider === "Gemini"
        ? await askGemini(ask)
        : await askOpenAiCompatible(provider, ask);
  const output = text.trim();
  if (!output) throw new Error(`${model} returned an empty answer`);
  return truncate(output, OUTPUT_LIMIT);
}

export const aiAction: ActionHandler = async (ctx) => {
  const model = required(ctx.field("model"), "Model");
  const output = await askAi({
    provider: ctx.field("provider"),
    model,
    apiKey: required(await ctx.secret("aiApiKey"), "API key"),
    instructions: ctx.text("instructions"),
    prompt: required(ctx.text("prompt"), "Prompt"),
  });
  return {
    summary: `${model.trim()}: ${truncate(output.replace(/\s+/g, " "), PREVIEW_LIMIT)}`,
    output,
  };
};
