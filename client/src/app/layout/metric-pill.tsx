import type { LucideIcon } from "lucide-react";
import { Badge } from "@/shared/ui/components/badge";

export type MetricPillProps = {
  readonly icon: LucideIcon;
  readonly label: string;
  readonly value: number;
};

export function MetricPill({ icon: Icon, label, value }: MetricPillProps) {
  return (
    <Badge
      aria-label={label}
      variant="secondary"
      className="gap-2 bg-primary/10 px-4 py-2 text-primary"
    >
      <Icon aria-hidden="true" />
      <span className="font-bold tabular-nums">{value}</span>
    </Badge>
  );
}
