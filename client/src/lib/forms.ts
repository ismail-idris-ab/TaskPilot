import type { FieldErrors, Resolver } from "react-hook-form";
import { z, type ZodTypeAny } from "zod";

export const createZodResolver =
  <TSchema extends ZodTypeAny>(schema: TSchema): Resolver<z.infer<TSchema>> =>
  async (values) => {
    const result = schema.safeParse(values);

    if (result.success) {
      return {
        errors: {},
        values: result.data
      };
    }

    const errors = result.error.issues.reduce<Record<string, { message: string; type: string }>>(
      (fieldErrors, issue) => {
        const field = issue.path[0];

        if (typeof field === "string" && !fieldErrors[field]) {
          fieldErrors[field] = {
            message: issue.message,
            type: issue.code
          };
        }

        return fieldErrors;
      },
      {}
    );

    return {
      errors: errors as FieldErrors<z.infer<TSchema>>,
      values: {}
    };
  };
