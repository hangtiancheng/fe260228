import { describe, expect, test } from "vitest";
import {
	hashPassword,
	isPasswordHash,
	verifyPassword,
} from "../src/shared/auth/password.js";

describe("password hashing", () => {
	test("hashes and verifies passwords", async () => {
		const hashedPassword = await hashPassword("correct-password");

		expect(isPasswordHash(hashedPassword)).toBe(true);
		await expect(
			verifyPassword("correct-password", hashedPassword),
		).resolves.toBe(true);
		await expect(
			verifyPassword("wrong-password", hashedPassword),
		).resolves.toBe(false);
	});

	test("rejects plaintext and malformed hashes", async () => {
		for (const value of [
			"legacy-password",
			"scrypt$1$bad$value",
			"scrypt$2$bad$value",
		])
			await expect(verifyPassword(value, value)).resolves.toBe(false);
	});
});
