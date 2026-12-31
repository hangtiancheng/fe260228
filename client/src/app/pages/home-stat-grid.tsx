import { homeStats } from "./home-stats";

export type HomeStatGridProps = {
  readonly values?: readonly string[];
};

export function HomeStatGrid({ values }: HomeStatGridProps) {
  return (
    <section
      aria-label="Learning platform statistics"
      className="grid w-full grid-cols-2 gap-y-6 rounded-3xl bg-secondary/60 py-7 lg:grid-cols-4"
    >
      {homeStats.map((stat, index) => {
        const Icon = stat.icon;
        const value = values?.[index] ?? stat.displayValue;

        return (
          <div
            className="flex flex-col-reverse items-center justify-end gap-2 px-3 text-center lg:border-r lg:last:border-none"
            key={stat.label}
          >
            <div className="flex flex-col gap-1">
              <span
                className="home-stat-value font-display text-3xl font-bold tabular-nums"
                data-suffix={stat.suffix}
                data-target={stat.target}
              >
                {value}
              </span>
              <span className="text-sm text-muted-foreground">
                {stat.label}
              </span>
            </div>
            <Icon aria-hidden="true" className="size-6 shrink-0 text-primary" />
          </div>
        );
      })}
    </section>
  );
}
