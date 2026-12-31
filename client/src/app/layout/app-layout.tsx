import type { ReactNode } from "react";
import { AppHeader } from "./app-header";

export type AppLayoutProps = {
  readonly activePath: string;
  readonly children: ReactNode;
};

export function AppLayout({ activePath, children }: AppLayoutProps) {
  return (
    <div
      id="smooth-wrapper"
      className="min-h-dvh bg-background text-foreground"
    >
      <div id="smooth-content">
        <AppHeader activePath={activePath} />
        <main
          aria-label="fe260228"
          className="mx-auto max-w-[1248px] px-4 py-6 pb-[max(2rem,env(safe-area-inset-bottom))] wrap-anywhere sm:px-8 sm:py-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
