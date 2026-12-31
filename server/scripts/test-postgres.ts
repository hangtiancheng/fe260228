import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { saveMasteredWords } from "../src/modules/learn/service.js";

if (!process.env.TEST_DATABASE_URL)
	throw new Error("Set TEST_DATABASE_URL to a migrated test database.");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET = randomUUID();
process.env.NODE_ENV = "test";
const { prisma } = await import("../src/shared/prisma/client.js");
const id = randomUUID();
const ids = [randomUUID(), randomUUID()];
try {
	await prisma.$transaction([
		prisma.user.create({
			data: { id, name: "Integration test", password: "disabled", phone: id },
		}),
		prisma.wordBook.createMany({ data: ids.map((id) => ({ id, word: id })) }),
		prisma.wordBookRecord.create({
			data: { userId: id, wordId: ids[0], isMaster: false },
		}),
	]);
	try {
		await assert.rejects(
			saveMasteredWords(prisma, id, [ids[0], randomUUID()]),
			{ code: "P2003" },
		);
		assert.equal(
			await prisma.wordBookRecord.count({
				where: { userId: id, isMaster: true },
			}),
			0,
		);
		const results = await Promise.all(
			Array.from({ length: 5 }, () =>
				saveMasteredWords(prisma, id, [...ids, ids[0]]),
			),
		);
		assert.equal(
			results.reduce((n, r) => n + r.savedCount, 0),
			2,
		);
		for (const result of results) {
			assert.equal(result.wordNumber, 2);
			assert.equal(result.dayNumber, 1);
		}
		console.log(
			"PostgreSQL rollback, promotion and concurrent retries passed.",
		);
	} finally {
		await prisma.$transaction([
			prisma.user.delete({ where: { id } }),
			prisma.wordBook.deleteMany({ where: { id: { in: ids } } }),
		]);
	}
} finally {
	await prisma.$disconnect();
}
