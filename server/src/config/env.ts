import { z } from "zod";

const parseClientOrigins = (value: string) =>
  value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const clientUrlSchema = z.string().refine((value) => {
  const origins = parseClientOrigins(value);

  return (
    origins.length > 0 &&
    origins.every((origin) => {
      try {
        const parsed = new URL(origin);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    })
  );
}, "CLIENT_URL must be one or more comma-separated HTTP(S) origins");

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: clientUrlSchema,
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  SKIP_DB_CONNECTION: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
}).superRefine((value, context) => {
  if (value.NODE_ENV !== "production") {
    return;
  }

  const hasInsecureOrigin = parseClientOrigins(value.CLIENT_URL).some((origin) => new URL(origin).protocol !== "https:");

  if (hasInsecureOrigin) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["CLIENT_URL"],
      message: "CLIENT_URL must use HTTPS origins in production"
    });
  }
});

export type EnvConfig = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  clientUrl: string;
  mongoUri: string;
  jwtSecret: string;
  skipDbConnection: boolean;
};

export const createEnv = (input: NodeJS.ProcessEnv): EnvConfig => {
  const parsed = envSchema.safeParse(input);

  if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  return {
    nodeEnv: parsed.data.NODE_ENV,
    port: parsed.data.PORT,
    clientUrl: parsed.data.CLIENT_URL,
    mongoUri: parsed.data.MONGODB_URI,
    jwtSecret: parsed.data.JWT_SECRET,
    skipDbConnection: parsed.data.SKIP_DB_CONNECTION
  };
};
