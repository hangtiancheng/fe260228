import { createRoot } from "react-dom/client";
import { App as AppRoot } from "./index";
import "./index.css";

import { ErrorState } from "./shared/ui";

import { init, enablePlugin } from "@yukino.js/sentry";
import { PerformancePlugin, ExposurePlugin } from "@yukino.js/sentry/plugins";
import {
  ReactErrorBoundary,
  type ReactErrorBoundaryProps,
} from "@yukino.js/sentry/react";

const dsn: unknown = import.meta.env.VITE_SENTRY_DSN;
if (import.meta.env.PROD && typeof dsn === "string" && dsn) {
  init({ dsn, visitorId: "" });
  enablePlugin(new PerformancePlugin());

  enablePlugin(new ExposurePlugin());
}

const boundaryProps: ReactErrorBoundaryProps = {
  fallback: <ErrorState />,
};

const rootElement = document.getElementById("root");

if (!(rootElement instanceof HTMLElement)) {
  throw new Error("Root element was not found.");
}

async function enableMocking(): Promise<void> {
  if (!import.meta.env.DEV || import.meta.env.VITE_MOCKS !== "true") {
    return;
  }

  const { worker } = await import("./mocks/browser");
  await worker.start({ onUnhandledRequest: "bypass" });
}

void enableMocking()
  .catch(console.error)
  .then(() => {
    createRoot(rootElement).render(
      import.meta.env.DEV ? (
        <AppRoot />
      ) : (
        <ReactErrorBoundary {...boundaryProps}>
          <AppRoot />
        </ReactErrorBoundary>
      ),
    );
  });
