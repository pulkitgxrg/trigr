export type ItemInput = { id: string; name: string; image: string };

export type FieldErrors = Partial<Record<keyof ItemInput, string>>;

const NAME_PATTERN = /^[A-Za-z][A-Za-z0-9]{1,49}$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]{1,49}$/;

export const slugify = (name: string) =>
  name
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export function validateItem(
  raw: { id: unknown; name: unknown; image: unknown },
  { requireId }: { requireId: boolean },
): { data: ItemInput; errors: null } | { data: null; errors: FieldErrors } {
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const image = typeof raw.image === "string" ? raw.image.trim() : "";
  const typedId = typeof raw.id === "string" ? raw.id.trim() : "";
  const id = typedId || slugify(name);
  const errors: FieldErrors = {};

  if (!NAME_PATTERN.test(name)) {
    errors.name = "Use PascalCase letters and digits, like DiscordMessage (2–50 characters).";
  }
  if (!isHttpUrl(image)) {
    errors.image = "Enter a full http(s) URL to an image.";
  }
  if (requireId && !ID_PATTERN.test(id)) {
    errors.id = "Use lowercase letters, digits and dashes, like discord-message.";
  }

  return Object.keys(errors).length > 0 ? { data: null, errors } : { data: { id, name, image }, errors: null };
}
