import { z } from "zod";

export const tokenPayloadSchema = z.object({
	userId: z.string(),
	name: z.string(),
	email: z.string().nullable().optional(),
});

export const signedTokenPayloadSchema = tokenPayloadSchema.extend({
	tokenType: z.enum(["access", "refresh"]),
	exp: z.number().int().positive(),
	iat: z.number().int().positive(),
	jti: z.uuid(),
});

export const tokenPairSchema = z.object({
	accessToken: z.string(),
	refreshToken: z.string(),
});

export type TokenPayload = z.infer<typeof tokenPayloadSchema>;
export type SignedTokenPayload = z.infer<typeof signedTokenPayloadSchema>;
export type TokenPair = z.infer<typeof tokenPairSchema>;
