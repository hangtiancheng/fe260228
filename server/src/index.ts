import { serve } from "@hono/node-server";
import "dotenv/config";
import { createApp } from "./app.js";
import { initCronJobs } from "./modules/ai/cron.js";
import { closeCheckpoint } from "./modules/ai/runtime.js";
import { env } from "./shared/config/env.js";
import { disconnectPrisma } from "./shared/prisma/index.js";
import { initMinio } from "./shared/utils/minio.js";

const app = createApp();

initMinio().catch((err) => {
	console.error("Failed to initialize Minio:", err);
});

const stopJobs = initCronJobs();

const port = env.PORT;

const server = serve(
	{
		fetch: app.fetch,
		port,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);

let closing = false;
const shutdown = async () => {
	if (closing) return;
	closing = true;
	setTimeout(() => process.exit(1), 30000).unref();
	await Promise.all([
		new Promise<void>((resolve) => server.close(() => resolve())),
		stopJobs(),
	]);
	await Promise.all([disconnectPrisma(), closeCheckpoint()]);
};
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
