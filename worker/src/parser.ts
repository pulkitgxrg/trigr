const PLACEHOLDER = /\{([A-Za-z0-9_$-]+(?:\.[A-Za-z0-9_$-]+)*)\}/g;

export function resolve(values: unknown, path: string): unknown {
  let current: unknown = values;
  for (const key of path.split(".")) {
    if (typeof current === "string") {
      try {
        current = JSON.parse(current);
      } catch {
        return undefined;
      }
    }
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

export function parse(text: unknown, values: unknown): string {
  if (typeof text !== "string" || text === "") return "";
  return text.replace(PLACEHOLDER, (match, path: string) => {
    const value = resolve(values, path);
    if (value === undefined) return match;
    if (value !== null && typeof value === "object") return JSON.stringify(value);
    return String(value);
  });
}
