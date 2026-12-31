import { ChevronDown, LogIn, LogOut, Moon, Settings, Sun } from "lucide-react";
import { useState } from "react";
import { AuthDialog } from "../../features/auth-ui";
import { useAuthSession } from "../../features/auth";
import { Button } from "@/shared/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/components/dropdown-menu";
import { useTheme } from "@/shared/providers/use-theme";
import { useAppServices } from "../use-app-services";
import { UserAvatar } from "./user-avatar";

function SignInButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        className="h-10 rounded-full px-3 sm:px-4"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <LogIn aria-hidden="true" className="hidden sm:block" />
        Sign in
      </Button>
      <AuthDialog isOpen={open} close={() => setOpen(false)} />
    </>
  );
}

export function ProfileMenu() {
  const { session } = useAppServices();
  const { user } = useAuthSession(session);
  const { theme, toggleTheme } = useTheme();
  if (!user) return <SignInButton />;

  const { name, bio } = user;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-full p-1 transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <UserAvatar avatarUrl={user.avatar ?? undefined} name={name} />
        <span className="hidden max-w-24 truncate text-sm font-semibold lg:inline">
          {name}
        </span>
        <ChevronDown
          className="hidden size-4 text-muted-foreground lg:block"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 max-w-[calc(100vw-1rem)] p-4"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <UserAvatar avatarUrl={user.avatar ?? undefined} name={name} />
            <div className="min-w-0">
              <h2 className="truncate font-bold">{name}</h2>
              {bio && (
                <p className="truncate text-sm text-muted-foreground">{bio}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-muted p-3">
              <div className="text-xs text-muted-foreground">Words</div>
              <div className="font-display text-xl font-bold tabular-nums">
                {user.wordNumber ?? 0}
              </div>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <div className="text-xs text-muted-foreground">Streak</div>
              <div className="font-display text-xl font-bold tabular-nums">
                {user.dayNumber ?? 0}
              </div>
            </div>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={toggleTheme}>
            {theme === "dark" ? (
              <Sun aria-hidden="true" />
            ) : (
              <Moon aria-hidden="true" />
            )}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </DropdownMenuItem>
          <div className="grid grid-cols-2 gap-2">
            <Button
              render={<a href="/setting/index" />}
              size="sm"
              variant="outline"
            >
              <Settings aria-hidden="true" />
              Profile
            </Button>
            <Button
              onClick={session.logout}
              size="sm"
              type="button"
              variant="destructive"
            >
              <LogOut aria-hidden="true" />
              Logout
            </Button>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
