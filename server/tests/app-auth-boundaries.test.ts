import { describe, expect, test } from "vitest";
import { createApp } from "../src/app.js";
import { generateToken } from "../src/shared/utils/auth.js";

describe("app auth boundaries", () => {
	test("rejects access tokens on the refresh-token endpoint", async () => {
		const app = createApp();
		const token = await generateToken({
			userId: "user-1",
			name: "Test User",
			email: null,
		});

		const response = await app.request("/api/v1/user/refresh-token", {
			method: "POST",
			body: JSON.stringify({ refreshToken: token.accessToken }),
			headers: { "Content-Type": "application/json" },
		});
		const body = await response.json();

		expect(response.status).toBe(401);
		expect(body).toMatchObject({
			code: 401,
			message: "token expired or invalid",
			ok: false,
		});
	});

	test("requires authentication for avatar uploads", async () => {
		const app = createApp();

		const response = await app.request("/api/v1/user/upload-avatar", {
			method: "POST",
		});
		const body = await response.json();

		expect(response.status).toBe(401);
		expect(body).toMatchObject({
			code: 401,
			message: "token not found",
			ok: false,
		});
	});
});
test.each([
	["POST", "ai/chat"],
	["GET", "ai/chat/history?role=normal&userId=someone"],
	["POST", "tracker/update-uv"],
])("%s %s needs verified identity", async (method, path) => {
	const response = await createApp().request(`/api/v1/${path}`, { method });
	expect(response.status).toBe(401);
});
test("rejects disguised avatar files before contacting storage", async () => {
	const { accessToken } = await generateToken({ userId: "u", name: "Ada" });
	const form = new FormData();
	form.append("file", new File(["invalid"], "a.png", { type: "image/png" }));
	const response = await createApp().request("/api/v1/user/upload-avatar", {
		method: "POST",
		body: form,
		headers: { Authorization: `Bearer ${accessToken}` },
	});
	expect(response.status).toBe(415);
});
