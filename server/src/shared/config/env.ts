import "dotenv/config";
import { z } from "zod";

const booleanEnvSchema = z
	.union([
		z.literal("1"),
		z.literal("0"),
		z.literal("true"),
		z.literal("false"),
	])
	.default("0")
	.transform((value) => value === "1" || value === "true");

export const aiProviderSchema = z.enum(["openai"]);

const requiredEmailCredentialMessage =
	"Email credentials are required when EMAIL_ENABLED=true";

const envSchema = z
	.object({
		NODE_ENV: z
			.enum(["production", "development", "test"])
			.default("development"),
		PORT: z.coerce.number().int().positive().max(65535).default(3000),
		LOG_LEVEL: z
			.enum(["silent", "fatal", "error", "warn", "info", "debug", "trace"])
			.default("info"),
		DATABASE_URL: z
			.string()
			.url({ protocol: /^postgres(ql)?$/ })
			.default("postgresql://root:pass@127.0.0.1:5432/fe26"),
		JWT_SECRET: z.string().trim().min(32),
		MINIO_ACCESS_KEY: z.string().min(1).default("admin"),
		MINIO_SECRET_KEY: z.string().min(1).default("12345678"),
		MINIO_PUBLIC_URL: z.url({ protocol: /^https?$/ }).optional(),
		MINIO_ENDPOINT: z.string().min(1).default("127.0.0.1"),
		MINIO_PORT: z.coerce.number().int().positive().max(65535).default(9000),
		MINIO_USE_SSL: booleanEnvSchema,
		MINIO_BUCKET: z.string().min(1).default("bucket"),
		AI_PROVIDER: aiProviderSchema.default("openai"),
		OPENAI_API_KEY: z.string().trim().default(""),
		OPENAI_MODEL: z.string().trim().min(1).default("gpt-4.1-mini"),
		OPENAI_BASE_URL: z
			.url({ protocol: /^https?$/ })
			.default("https://api.openai.com/v1"),
		OPENAI_REASONING_MODEL: z.string().trim().min(1).default("o4-mini"),
		BOCHA_ENABLED: booleanEnvSchema,
		BOCHA_SEARCH_URL: z.string().default(""),
		BOCHA_API_KEY: z.string().trim().default(""),
		REDIS_HOST: z.string().default("127.0.0.1"),
		REDIS_PORT: z.coerce.number().int().positive().max(65535).default(6379),
		REDIS_PASSWORD: z.string().default(""),
		EMAIL_ENABLED: booleanEnvSchema,
		EMAIL_HOST: z.string().trim().default(""),
		EMAIL_PORT: z.coerce.number().int().positive().max(65535).default(465),
		EMAIL_USE_SSL: booleanEnvSchema,
		EMAIL_USER: z.string().trim().default(""),
		EMAIL_PASSWORD: z.string().default(""),
		EMAIL_FROM: z.string().trim().default(""),
	})
	.superRefine((value, ctx) => {
		if (value.EMAIL_ENABLED && value.EMAIL_HOST.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: requiredEmailCredentialMessage,
				path: ["EMAIL_HOST"],
			});
		}

		if (value.EMAIL_ENABLED && value.EMAIL_USER.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: requiredEmailCredentialMessage,
				path: ["EMAIL_USER"],
			});
		}

		if (value.EMAIL_ENABLED && value.EMAIL_PASSWORD.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: requiredEmailCredentialMessage,
				path: ["EMAIL_PASSWORD"],
			});
		}

		if (value.EMAIL_ENABLED && value.EMAIL_FROM.length === 0) {
			ctx.addIssue({
				code: "custom",
				message: requiredEmailCredentialMessage,
				path: ["EMAIL_FROM"],
			});
		}
	});

export const parseEnv = (source: unknown) => envSchema.parse(source);

export const env = parseEnv(process.env);
export type Env = z.infer<typeof envSchema>;
