import { z } from "zod";

const config = z
	.object({
		STAGING_BASE_URL: z.url({ protocol: /^https?$/ }),
		STAGING_SMOKE_TIMEOUT_MS: z.coerce
			.number()
			.int()
			.positive()
			.max(60000)
			.default(5000),
	})
	.parse(process.env);
for (const [route, schema] of [
	["health", z.object({ status: z.literal("ok") })],
	["ready", z.object({ status: z.literal("ready") })],
	["ai/prompt/list", z.array(z.object({ role: z.string() })).nonempty()],
	["course/list", z.array(z.object({ id: z.string() }))],
	[
		"word-book?pageSize=1",
		z.object({ total: z.number(), list: z.array(z.unknown()) }),
	],
] as const) {
	const response = await fetch(
		new URL(`/api/v1/${route}`, config.STAGING_BASE_URL),
		{
			signal: AbortSignal.timeout(config.STAGING_SMOKE_TIMEOUT_MS),
			redirect: "error",
		},
	);
	if (!response.ok) throw new Error(`${route} HTTP ${response.status}`);
	z.object({ ok: z.literal(true), code: z.literal(200), data: schema }).parse(
		await response.json(),
	);
	console.log("OK", route);
}
