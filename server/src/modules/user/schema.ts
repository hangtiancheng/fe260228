import { z } from "zod";

const optionalNullableStringSchema = z.string().max(512).nullish();
const optionalEmailSchema = z.email().optional().or(z.literal("")).or(z.null());

export const loginSchema = z.object({
	phone: z.string().regex(/^1[3-9]\d{9}$/),
	password: z.string().min(6).max(64),
});

export const registerSchema = z.object({
	name: z.string().trim().min(1).max(32),
	phone: z.string().regex(/^1[3-9]\d{9}$/),
	password: z.string().min(6).max(64),
	email: z.email().optional().or(z.literal("")),
});

export const refreshTokenSchema = z.object({
	refreshToken: z.string().min(1),
});

export const updateUserSchema = z.strictObject({
	name: z.string().trim().min(1).max(32).optional(),
	email: optionalEmailSchema,
	address: optionalNullableStringSchema,
	avatar: z
		.url({ protocol: /^https?$/ })
		.max(2048)
		.nullish(),
	bio: z.string().max(120).nullish(),
	isTimingTask: z.boolean().optional(),
	timingTaskTime: z
		.string()
		.regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/)
		.or(z.literal(""))
		.optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
