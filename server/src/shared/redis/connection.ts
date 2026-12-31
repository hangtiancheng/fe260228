import { Redis } from "ioredis";
import { env } from "../config/env.js";

export const createRedisConnection = (probe = false) =>
	new Redis({
		host: env.REDIS_HOST,
		port: env.REDIS_PORT,
		password: env.REDIS_PASSWORD || undefined,
		maxRetriesPerRequest: probe ? 0 : null,
		...(probe
			? {
					connectTimeout: 2000,
					commandTimeout: 2500,
					retryStrategy: () => null,
				}
			: {}),
	});
