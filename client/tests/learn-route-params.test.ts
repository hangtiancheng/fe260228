import { describe, expect, test } from "vitest";
import {
  parseLearnRouteParams,
  parseLearnRoutePath,
} from "../src/features/learning";

describe("parseLearnRoutePath", () => {
  test("parses and decodes the learning route", () => {
    expect(parseLearnRoutePath("/courses/learn/course-1/CET%204")).toEqual({
      courseId: "course-1",
      title: "CET 4",
    });
  });

  test("rejects incomplete or unrelated learning paths", () => {
    expect(() => parseLearnRoutePath("/other/route/123/title")).toThrow();
    expect(() =>
      parseLearnRoutePath("/courses/learn/123/title/extra"),
    ).toThrow();
    expect(() => parseLearnRoutePath("/courses/learn")).toThrow();
  });

  test("rejects blank provider route params", () => {
    expect(() =>
      parseLearnRouteParams({ courseId: "course-1", title: " " }),
    ).toThrow();
  });
});
