import { randomUUID } from "node:crypto";
import { createMiddleware } from "hono/factory";

const requestIdHeader = "x-request-id";

export const requestIdMiddleware = createMiddleware(async (c, next) => {
	const supplied = c.req.header(requestIdHeader);
	const requestId =
		supplied && /^[a-zA-Z0-9._:-]{1,128}$/.test(supplied)
			? supplied
			: randomUUID();
	c.set("requestId", requestId);
	c.header(requestIdHeader, requestId);
	await next();
});
