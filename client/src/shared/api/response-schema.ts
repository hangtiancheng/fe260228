import { z } from "zod";
export function createResponseSchema<DataSchema extends z.ZodType>(
  dataSchema: DataSchema,
) {
  return z.object({
    code: z.literal(200),
    ok: z.literal(true),
    message: z.string(),
    timestamp: z.number(),
    data: dataSchema,
  });
}
