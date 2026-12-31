import { lazy } from "react";
export const ChatPage = lazy(async () => ({
  default: (await import("./chat-page")).ChatPage,
}));
export const CourseLearnPage = lazy(async () => ({
  default: (await import("./course-learn-page")).CourseLearnPage,
}));
export const CoursesPage = lazy(async () => ({
  default: (await import("./courses-page")).CoursesPage,
}));
export const HomePage = lazy(async () => ({
  default: (await import("./home-page")).HomePage,
}));
export const SettingsPage = lazy(async () => ({
  default: (await import("./settings-page")).SettingsPage,
}));
export const WordBookPage = lazy(async () => ({
  default: (await import("./word-book-page")).WordBookPage,
}));
