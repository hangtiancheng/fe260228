import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		maxWorkers: 2,
		env: {
			JWT_SECRET: "vitest-only-secret-do-not-use-outside-tests",
			LOG_LEVEL: "silent",
		},
		exclude: [
			"**/node_modules/**",
			"**/dist/**",
			"**/cypress/**",
			"**/.{idea,git,cache,output,temp}/**",
		],
		coverage: {
			exclude: [
				"coverage/**",
				"dist/**",
				"src/generated/**",
				"src/types/**",
				"**/*.test.ts",
				"**/*.types.ts",
			],
			include: ["src/**/*.ts", "prisma/**/*.ts"],
			provider: "v8",
			reporter: ["text", "json-summary"],
			reportsDirectory: "coverage",
		},
	},
});
