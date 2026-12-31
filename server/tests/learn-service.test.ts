import { describe, expect, test } from "vitest";
import {
	buildWordBookRecords,
	nextStreak,
} from "../src/modules/learn/service.js";

describe("learn service", () => {
	test("builds mastered word records", () => {
		expect(buildWordBookRecords("user-1", ["word-1", "word-2"])).toEqual([
			{ userId: "user-1", wordId: "word-1", isMaster: true },
			{ userId: "user-1", wordId: "word-2", isMaster: true },
		]);
	});

	test("deduplicates a repeated word in a batch", () => {
		expect(buildWordBookRecords("u", ["w", "w"])).toHaveLength(1);
	});
	test("counts consecutive local calendar days once and resets after a gap", () => {
		const now = new Date(2026, 4, 3, 1);
		expect(nextStreak(undefined, 0, now)).toBe(1);
		expect(nextStreak(now, 2, now)).toBe(2);
		expect(nextStreak(new Date(2026, 4, 2, 23), 2, now)).toBe(3);
		expect(nextStreak(new Date(2026, 4, 1, 23), 2, now)).toBe(1);
	});
});
