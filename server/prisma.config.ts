import { defineConfig } from "prisma/config";
import "dotenv/config";

export default defineConfig({
	experimental: { externalTables: true },
	tables: {
		external: [
			"public.checkpoint_blobs",
			"public.checkpoint_migrations",
			"public.checkpoint_writes",
			"public.checkpoints",
		],
	},
	schema: "prisma/schema.prisma",
	migrations: {
		path: "prisma/migrations",
	},
	datasource: {
		url: process.env.DATABASE_URL,
	},
});
