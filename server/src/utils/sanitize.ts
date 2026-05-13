const dangerousKeys = new Set(["__proto__", "constructor", "prototype"]);
const unsafeControlCharacters = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const isUnsafeObjectKey = (key: string) => dangerousKeys.has(key) || key.startsWith("$") || key.includes(".");

export const sanitizeInput = (value: unknown): unknown => {
  if (typeof value === "string") {
    return value.replace(unsafeControlCharacters, "");
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeInput);
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, nestedValue] of Object.entries(value)) {
    if (isUnsafeObjectKey(key)) {
      continue;
    }

    sanitized[key] = sanitizeInput(nestedValue);
  }

  return sanitized;
};
