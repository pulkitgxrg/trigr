const PREFIX = "enc:v1:";

export const SECRET_KEYS = [
  "smtpPassword",
  "discordWebhookUrl",
  "slackWebhookUrl",
  "httpHeaders",
  "teamsWebhookUrl",
  "googleChatWebhookUrl",
  "telegramBotToken",
] as const;

const toB64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");
const fromB64 = (value: string) => new Uint8Array(Buffer.from(value, "base64"));

export const isSealed = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith(PREFIX);

async function getKey() {
  const raw = process.env.CREDENTIALS_KEY;
  if (!raw) throw new Error("CREDENTIALS_KEY is not configured on the server");
  const bytes = fromB64(raw);
  if (bytes.length !== 32) throw new Error("CREDENTIALS_KEY must be 32 bytes, base64-encoded");
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function sealSecret(plain: string, owner: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(owner) },
    await getKey(),
    new TextEncoder().encode(plain),
  );
  return `${PREFIX}${toB64(iv)}:${toB64(new Uint8Array(cipher))}`;
}

export async function openSecret(sealed: string, owner: string) {
  const [iv, data] = sealed.slice(PREFIX.length).split(":");
  if (!iv || !data) throw new Error("Malformed secret");
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64(iv), additionalData: new TextEncoder().encode(owner) },
    await getKey(),
    fromB64(data),
  );
  return new TextDecoder().decode(plain);
}

export async function openIfSealed(value: unknown, owner: string) {
  if (isSealed(value)) return openSecret(value, owner);
  return typeof value === "string" ? value : "";
}

export async function sealMetadata(metadata: unknown, owner: string) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return metadata ?? {};
  const result: Record<string, unknown> = { ...(metadata as Record<string, unknown>) };
  for (const key of SECRET_KEYS) {
    const value = result[key];
    if (typeof value === "string" && value !== "" && !isSealed(value)) {
      result[key] = await sealSecret(value, owner);
    }
  }
  return result;
}
