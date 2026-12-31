import { Button } from "@/shared/ui/components/button";
import { motion } from "motion/react";
import type { AppNavigationItem } from "../../shared/navigation";
import { cn } from "@/shared/ui/lib/utils";

export type NavigationPillProps = {
  readonly activePath: string;
  readonly item: AppNavigationItem;
};

export function NavigationPill({ activePath, item }: NavigationPillProps) {
  const Icon = item.icon;
  const isActive =
    activePath === item.path ||
    (item.path === "/courses/index" &&
      activePath.startsWith("/courses/learn/"));

  return (
    <Button
      variant="ghost"
      render={<a href={item.path} />}
      className={cn(
        "relative h-10 flex-col gap-1 rounded-xl text-[10px] font-semibold has-[>svg]:px-0 max-[360px]:text-[9px] sm:flex-row sm:gap-2 sm:text-sm sm:has-[>svg]:px-3 xl:has-[>svg]:px-4",
        isActive
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground",
      )}
      aria-label={item.label}
      aria-current={isActive ? "page" : undefined}
    >
      {isActive ? (
        <motion.span
          layoutId="nav-pill-bg"
          className="absolute inset-0 rounded-xl bg-secondary"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      ) : null}
      <Icon aria-hidden="true" className="relative size-[18px]" />
      <span className="relative">{item.label}</span>
    </Button>
  );
}
