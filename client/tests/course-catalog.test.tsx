import brandImage from "@/assets/brand.jpeg";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AppServicesProvider } from "../src/app/app-services-context";
import { createAppServices } from "../src/app/app-services";
import type { AppConfig } from "../src/shared/config";
import { CourseCard } from "../src/features/courses/course-card";
import { CourseCatalog } from "../src/features/courses";

const testConfig: AppConfig = {
  dataProvider: "swr",
  requestTimeoutMs: 50_000,
  routerProvider: "react-router",
  baseUrl: "/api/v1",
  socketBaseUrl: "http://localhost:3000",
  storeProvider: "zustand",
};

const course = {
  description: "Build core vocabulary.",
  id: "course-1",
  name: "Starter Vocabulary",
  price: "19.9",
  teacher: "AI Coach",
  url: "/uploads/course.png",
  value: "starter",
};

function successResponse(data: unknown, path: string): Response {
  return new Response(
    JSON.stringify({
      code: 200,
      data,
      message: "ok",
      path,
      ok: true,
      timestamp: Date.now(),
    }),
    { headers: { "Content-Type": "application/json" }, status: 200 },
  );
}

describe("CourseCatalog", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  test.each(["", "/src/assets/react.svg", "https://cdn.example/react.svg?v=1"])(
    "uses the brand thumbnail for a placeholder URL (%s)",
    (url) => {
      render(
        <CourseCard course={{ ...course, url }} serverBaseUrl="/api/v1" />,
      );
      expect(screen.getByRole("img", { name: course.name })).toHaveAttribute(
        "src",
        brandImage,
      );
    },
  );

  test("falls back to the brand image when a course cover cannot load", () => {
    render(<CourseCard course={course} serverBaseUrl="/api/v1" />);
    const cover = screen.getByRole("img", { name: course.name });
    expect(cover).toHaveAttribute("src", course.url);
    fireEvent.error(cover);
    expect(cover).toHaveAttribute("src", brandImage);
  });

  test("loads courses and renders start learning links", async () => {
    const fetchMock: typeof fetch = async () =>
      successResponse([course], "/course/list");
    vi.stubGlobal("fetch", fetchMock);

    const services = createAppServices({
      config: testConfig,
      navigateHome: vi.fn(),
    });

    render(
      <AppServicesProvider services={services}>
        <CourseCatalog />
      </AppServicesProvider>,
    );

    expect(
      await screen.findByRole("heading", { name: course.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Start learning/ }),
    ).toHaveAttribute(
      "href",
      `/courses/learn/${encodeURIComponent(course.id)}/${encodeURIComponent(course.name)}`,
    );
  });
});
