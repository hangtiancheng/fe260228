import type { PrismaClient } from "../generated/prisma/client.js";
import { env } from "../shared/config/env.js";
import { prisma } from "../shared/prisma/index.js";
import { createRedisConnection } from "../shared/redis/connection.js";
import { getBucket, minioClient } from "../shared/utils/minio.js";
import { createAiConfigCheck } from "./ai-readiness.js";
import {
	createDependencyStatus,
	type ReadinessCheck,
	type ReadinessReport,
} from "./readiness-types.js";

export const createPostgresCheck =
	(client: PrismaClient): ReadinessCheck =>
	async () => {
		try {
			await client.$queryRaw`SELECT 1`;
			return createDependencyStatus("postgres", true, "connected");
		} catch {
			return createDependencyStatus("postgres", false, "unavailable");
		}
	};

export const createRedisCheck = (): ReadinessCheck => async () => {
	const connection = createRedisConnection(true);
	try {
		await connection.ping();
		return createDependencyStatus("redis", true, "connected");
	} catch {
		return createDependencyStatus("redis", false, "unavailable");
	} finally {
		connection.disconnect();
	}
};

export const createMinioCheck = (): ReadinessCheck => async () => {
	try {
		if (!(await minioClient.bucketExists(getBucket())))
			return createDependencyStatus("minio", false, "bucket missing");
		return createDependencyStatus("minio", true, "bucket reachable");
	} catch {
		return createDependencyStatus("minio", false, "unavailable");
	}
};

export const defaultReadinessChecks = (): readonly ReadinessCheck[] => [
	createPostgresCheck(prisma),
	...(env.EMAIL_ENABLED ? [createRedisCheck()] : []),
	createMinioCheck(),
	createAiConfigCheck(),
];

export const createReadinessReport = async (
	checks: readonly ReadinessCheck[],
): Promise<ReadinessReport> => {
	const dependencies = await Promise.all(
		checks.map(async (check) => {
			let timer: ReturnType<typeof setTimeout> | undefined;
			try {
				return await Promise.race([
					check(),
					new Promise<never>((_, reject) => {
						timer = setTimeout(reject, 4000);
					}),
				]);
			} catch {
				return createDependencyStatus("probe", false, "unavailable");
			} finally {
				clearTimeout(timer);
			}
		}),
	);
	const ready = dependencies.every((dependency) => dependency.ok);

	return {
		status: ready ? "ready" : "not_ready",
		dependencies,
	};
};

export type { ReadinessCheck, ReadinessReport };
export { createAiConfigCheck, createDependencyStatus };
