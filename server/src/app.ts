import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { pinoLogger } from "hono-pino";
import { Prisma } from "./generated/prisma/client.js";
import aiRouter from "./modules/ai/index.js";
import courseRouter from "./modules/course/index.js";
import learnRouter from "./modules/learn/index.js";
import trackerRouter from "./modules/tracker/index.js";
import userRouter from "./modules/user/index.js";
import wordBookRouter from "./modules/word-book/index.js";
import {
	createReadinessReport,
	defaultReadinessChecks,
	type ReadinessCheck,
} from "./operations/readiness.js";
import { env } from "./shared/config/env.js";
import { requestIdMiddleware } from "./shared/middleware/request-id.js";
import withPrisma from "./shared/prisma/index.js";
import { error, success } from "./shared/utils/response.js";
import type { HonoContext } from "./types/index.js";

interface AppOptions {
	readonly readinessChecks?: readonly ReadinessCheck[];
}

export const createApp = (options: AppOptions = {}) => {
	const app = new Hono<HonoContext>();
	const readinessChecks = options.readinessChecks ?? defaultReadinessChecks();
	const pino =
		env.NODE_ENV !== "development"
			? { level: env.LOG_LEVEL }
			: {
					level: env.LOG_LEVEL,
					transport: {
						target: "pino-pretty",
						options: {
							colorize: true,
						},
					},
				};

	app.use("*", requestIdMiddleware);
	app.use("*", async (c, next) => {
		c.header("Cache-Control", "no-store");
		await next();
	});
	app.use(
		"*",
		pinoLogger({
			pino,
			http: {
				onReqBindings: (c) => ({ method: c.req.method, path: c.req.path }),
				onResBindings: (c) => ({ status: c.res.status }),
				onResMessage: () => "Request completed",
			},
		}),
	);
	app.use("*", async (c, next) =>
		bodyLimit({
			maxSize:
				c.req.path === "/api/v1/user/upload-avatar"
					? 6 * 1024 * 1024
					: 128 * 1024,
			onError: () => c.json(error(null, "request too large", 413), 413),
		})(c, next),
	);
	app.get("/api/v1/word-marquee", withPrisma, async (c) => {
		const words = await c.get("prisma").wordBook.findMany({
			where: { phonetic: { not: null }, translation: { not: null } },
			orderBy: [{ frq: "asc" }, { id: "asc" }],
			take: 18,
			select: {
				id: true,
				word: true,
				phonetic: true,
				translation: true,
				gre: true,
				cet4: true,
			},
		});
		return c.json(
			success(
				words.map(({ id, word, phonetic, translation, gre, cet4 }) => ({
					id,
					word,
					phonetic,
					meaning: translation,
					level: gre ? "advanced" : cet4 ? "core" : "daily",
				})),
			),
		);
	});

	app.get("/api/v1/health", (c) => c.json(success({ status: "ok" })));
	app.get("/api/v1/ready", async (c) => {
		const report = await createReadinessReport(readinessChecks);
		const status = report.status === "ready" ? 200 : 503;
		return c.json(
			report.status === "ready"
				? success(report)
				: error(report, "dependencies unavailable", status),
			status,
		);
	});

	app.route("/api/v1/user", userRouter);
	app.route("/api/v1/word-book", wordBookRouter);
	app.route("/api/v1/ai", aiRouter);

	app.route("/api/v1/course", courseRouter);
	app.route("/api/v1/learn", learnRouter);
	app.route("/api/v1/tracker", trackerRouter);

	app.notFound((c) => c.json(error(null, "not found", 404), 404));
	app.onError((err, c) => {
		if (err instanceof HTTPException)
			return c.json(error(null, "invalid request", err.status), err.status);
		if (err instanceof Prisma.PrismaClientKnownRequestError) {
			if (err.code === "P2002")
				return c.json(error(null, "record already exists", 409), 409);
			if (err.code === "P2003" || err.code === "P2025")
				return c.json(error(null, "record not found", 404), 404);
		}
		c.var.logger?.error({ type: err.name }, "Unhandled server error");
		return c.json(error(null, "internal server error", 500), 500);
	});

	return app;
};

export type AppType = ReturnType<typeof createApp>;
