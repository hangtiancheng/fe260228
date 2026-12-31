import { describe, expect, test } from "vitest";
import { formatCourse } from "../src/modules/course/service.js";

describe("course service", () => {
	test("keeps decimal precision when rounding prices", () => {
		expect(formatCourse({ price: "1.005" }).price).toBe("1.01");
	});
	test("formats course price for API responses", () => {
		expect(formatCourse({ id: "course-1", price: "19.9" })).toEqual({
			id: "course-1",
			price: "19.90",
		});
	});
});
