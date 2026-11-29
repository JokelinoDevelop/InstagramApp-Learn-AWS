import type { z } from "zod";

/**
 * Validates environment variables against a schema. Call it at module scope so
 * a misconfigured Lambda fails during cold start instead of on every request.
 * Only field names are reported, never values, so secrets don't reach the logs.
 */
export const loadConfig = <Schema extends z.ZodType>(
  schema: Schema,
  env: NodeJS.ProcessEnv = process.env
): z.infer<Schema> => {
  const result = schema.safeParse(env);

  if (!result.success) {
    const invalidFields = result.error.issues.map((issue) =>
      issue.path.join(".")
    );
    throw new Error(`Invalid configuration: ${invalidFields.join(", ")}`);
  }

  return result.data;
};
