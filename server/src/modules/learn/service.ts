import dayjs from "dayjs";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";

export function nextStreak(
	previous: Date | undefined,
	days: number,
	now: Date,
) {
	const today = dayjs(now);
	if (!previous) return 1;
	if (today.isSame(previous, "day")) return Math.max(1, days);
	return today.subtract(1, "day").isSame(previous, "day")
		? Math.max(1, days) + 1
		: 1;
}

export const buildWordBookRecords = (
	userId: string,
	wordIds: readonly string[],
) =>
	Array.from(new Set(wordIds), (wordId) => ({
		wordId,
		userId,
		isMaster: true,
	}));

export async function saveMasteredWordsInTransaction(
	tx: Prisma.TransactionClient,
	userId: string,
	wordIds: readonly string[],
) {
	// Serialize batches per user before reading progress, including retries from other devices.
	const [user] = await tx.$queryRaw<
		{ dayNumber: number }[]
	>`SELECT "dayNumber" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
	const now = new Date();
	const previous = await tx.wordBookRecord.findFirst({
		where: { userId, isMaster: true },
		orderBy: { createdAt: "desc" },
		select: { createdAt: true },
	});
	const promoted = await tx.wordBookRecord.updateMany({
		where: { userId, wordId: { in: [...wordIds] }, isMaster: false },
		data: { isMaster: true, createdAt: now },
	});
	const added = await tx.wordBookRecord.createMany({
		data: buildWordBookRecords(userId, wordIds).map((record) => ({
			...record,
			createdAt: now,
		})),
		skipDuplicates: true,
	});
	const savedCount = promoted.count + added.count;
	const progress = await tx.user.update({
		where: { id: userId },
		data: {
			wordNumber: { increment: savedCount },
			...(savedCount && user
				? { dayNumber: nextStreak(previous?.createdAt, user.dayNumber, now) }
				: {}),
		},
		select: { wordNumber: true, dayNumber: true },
	});
	return { savedCount, ...progress };
}

export function saveMasteredWords(
	prisma: PrismaClient,
	userId: string,
	wordIds: readonly string[],
) {
	return prisma.$transaction((tx) =>
		saveMasteredWordsInTransaction(tx, userId, wordIds),
	);
}
