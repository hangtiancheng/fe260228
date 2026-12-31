import { z } from "zod";

export const saveWordMasterSchema = z.object({
	wordIds: z.array(z.string().trim().min(1).max(128)).min(1).max(10),
});

export type SaveWordMasterInput = z.infer<typeof saveWordMasterSchema>;
