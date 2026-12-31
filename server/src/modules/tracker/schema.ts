import { z } from "zod";

const jsonScalarSchema = z.union([
	z.string(),
	z.number(),
	z.boolean(),
	z.null(),
]);
const flatJsonObjectSchema = z.record(z.string(), jsonScalarSchema);
export const eventPayloadSchema = z.union([
	jsonScalarSchema,
	z.array(jsonScalarSchema),
	flatJsonObjectSchema,
]);

export const uvSchema = z.object({
	anonymousId: z.string().min(1).max(512),

	browser: z.string().optional(),
	os: z.string().optional(),
	device: z.string().optional(),
});

export const updateUvSchema = z.object({
	visitorId: z.string().min(1).max(512),
	anonymousId: z.string().min(1).max(512),
});

export const performanceSchema = z.object({
	visitorId: z.string().min(1).max(512),
	fp: z.number().nonnegative().optional(),
	fcp: z.number().nonnegative().optional(),
	lcp: z.number().nonnegative().optional(),
	inp: z.number().nonnegative().optional(),
	cls: z.number().nonnegative().optional(),
});

export const pvSchema = z.object({
	visitorId: z.string().min(1).max(512),
	url: z.string().min(1).max(512),
	referrer: z.string().optional(),
	path: z.string().min(1).max(512),
});

export const eventSchema = z.object({
	visitorId: z.string().min(1).max(512),
	event: z.string().min(1).max(512),
	payload: eventPayloadSchema.optional(),
	url: z.string().optional(),
});

export const errorSchema = z.object({
	visitorId: z.string().min(1).max(512),
	error: z.string().min(1).max(512),
	message: z.string().min(1).max(512),
	stack: z.string().optional(),
	url: z.string().optional(),
});
