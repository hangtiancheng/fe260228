import brandImage from "@/assets/brand.jpeg";
import { Avatar, AvatarImage } from "@/shared/ui/components/avatar";
import { Flame, Moon, Sparkles, Sun } from "lucide-react";
import { useAuthSession } from "../../features/auth";
import { appNavigationItems } from "../../shared/navigation";
import { useTheme } from "@/shared/providers/use-theme";
import { Button } from "@/shared/ui/components/button";
import { useAppServices } from "../use-app-services";
import { MetricPill } from "./metric-pill";
import { NavigationPill } from "./navigation-pill";
import { ProfileMenu } from "./profile-menu";

export type AppHeaderProps = { readonly activePath: string };

export function AppHeader({ activePath }: AppHeaderProps) {
  const { session } = useAppServices();
  const { user } = useAuthSession(session);
  const { theme, toggleTheme } = useTheme();
  const ThemeIcon = theme === "dark" ? Sun : Moon;
  return (
    <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1248px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-8 lg:py-3.5">
        <Button
          variant="link"
          className="gap-2 p-0 text-xl font-extrabold tracking-tight text-foreground hover:no-underline"
          render={<a aria-label="English practice" href="/" />}
        >
          <Avatar size="lg" className="ring-1 ring-border">
            <AvatarImage
              src={brandImage}
              alt=""
              className="origin-[50%_30%] scale-185 dark:brightness-85"
            />
          </Avatar>
          fe260228
        </Button>
        <nav
          aria-label="Primary navigation"
          className="order-last grid w-full grid-cols-5 min-[900px]:order-none min-[900px]:w-auto sm:flex sm:justify-center sm:gap-1"
        >
          {appNavigationItems.map((item) => (
            <NavigationPill
              activePath={activePath}
              item={item}
              key={item.path}
            />
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user && (
            <div className="hidden gap-2 xl:flex">
              <MetricPill
                icon={Sparkles}
                label="Words learned"
                value={user.wordNumber}
              />
              <MetricPill
                icon={Flame}
                label="Learning streak"
                value={user.dayNumber}
              />
            </div>
          )}
          <Button
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            className="size-11 rounded-full text-muted-foreground"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
          >
            <ThemeIcon className="size-5" />
          </Button>
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
}
