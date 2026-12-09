const PREFIX = "enc:v1:";
const IV_BYTES = 12;
const KEY_BYTES = 32;

const SECRET_KEYS = new Set([
  "smtpPassword",
  "discordWebhookUrl",
  "slackWebhookUrl",
  "httpHeaders",
  "teamsWebhookUrl",
  "googleChatWebhookUrl",
  "telegramBotToken",
  "ntfyTopic",
  "ntfyToken",
  "aiApiKey",
]);

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const toBase64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");
const fromBase64 = (value: string) => new Uint8Array(Buffer.from(value, "base64"));

const isSealed = (value: unknown): value is string => typeof value === "string" && value.startsWith(PREFIX);

let cachedKey: { raw: string; key: Promise<CryptoKey> } | undefined;

function getKey() {
  const raw = process.env.CREDENTIALS_KEY;
  if (!raw) throw new Error("CREDENTIALS_KEY is not configured");
  if (cachedKey?.raw !== raw) {
    const bytes = fromBase64(raw);
    if (bytes.length !== KEY_BYTES) throw new Error("CREDENTIALS_KEY must be 32 bytes, base64-encoded");
    cachedKey = { raw, key: crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["encrypt", "decrypt"]) };
  }
  return cachedKey.key;
}

const gcm = (iv: Uint8Array<ArrayBuffer>, owner: string): AesGcmParams => ({
  name: "AES-GCM",
  iv,
  additionalData: encoder.encode(owner),
});

async function sealSecret(plain: string, owner: string) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const data = await crypto.subtle.encrypt(gcm(iv, owner), await getKey(), encoder.encode(plain));
  return `${PREFIX}${toBase64(iv)}:${toBase64(new Uint8Array(data))}`;
}

async function openSecret(sealed: string, owner: string) {
  const [iv, data, extra] = sealed.slice(PREFIX.length).split(":");
  if (!iv || !data || extra !== undefined) throw new Error("A saved secret is malformed");
  const key = await getKey();
  try {
    return decoder.decode(await crypto.subtle.decrypt(gcm(fromBase64(iv), owner), key, fromBase64(data)));
  } catch {
    throw new Error("Couldn't decrypt a saved secret. CREDENTIALS_KEY must match the one used when it was saved.");
  }
}

export async function openIfSealed(value: unknown, owner: string) {
  if (isSealed(value)) return openSecret(value, owner);
  return typeof value === "string" ? value : "";
}

export async function sealMetadata(metadata: unknown, owner: string) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return metadata ?? {};
  const entries = await Promise.all(
    Object.entries(metadata).map(async ([key, value]) =>
      SECRET_KEYS.has(key) && typeof value === "string" && value !== "" && !isSealed(value)
        ? [key, await sealSecret(value, owner)]
        : [key, value],
    ),
  );
  return Object.fromEntries(entries);
}
