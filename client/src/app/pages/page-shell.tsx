import type { LucideIcon } from "lucide-react";
import { Badge } from "@/shared/ui/components/badge";

export type PageShellProps = {
  readonly description: string;
  readonly icon: LucideIcon;
  readonly kicker: string;
  readonly title: string;
};

export function PageShell({
  description,
  icon: Icon,
  kicker,
  title,
}: PageShellProps) {
  return (
    <section className="flex min-h-112 items-center justify-center rounded-lg bg-muted">
      <div className="flex max-w-2xl flex-col items-center gap-5 text-center">
        <Badge className="gap-2 bg-primary/10 px-3 py-1 text-primary">
          <Icon aria-hidden="true" />
          {kicker}
        </Badge>
        <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl">
          {title}
        </h1>
        <p className="text-lg leading-8 text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}
