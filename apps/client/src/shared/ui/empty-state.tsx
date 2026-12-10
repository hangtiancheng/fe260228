import { Inbox } from "lucide-react";

export function EmptyState() {
  return (
    <section className="flex min-h-72 items-center justify-center rounded-lg bg-muted">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <Inbox aria-hidden="true" className="size-9 text-muted-foreground" />
        <h2 className="text-xl font-semibold tracking-tight">
          Nothing here yet
        </h2>
        <p className="text-muted-foreground">
          This area is ready for the next migration milestone.
        </p>
      </div>
    </section>
  );
}
