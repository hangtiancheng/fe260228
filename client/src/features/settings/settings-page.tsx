import { useAuthSession } from "../auth";
import { Settings } from "lucide-react";
import { useState } from "react";
import { AuthDialog } from "../auth-ui";
import { useAppServices } from "../../app/use-app-services";
import { createAvatarUrl } from "./avatar-url";
import { AccountCard } from "./account-card";
import { AvatarCard } from "./avatar-card";
import { ProfileForm } from "./profile-form";
import { TaskCard } from "./task-card";
import { useSettingsProfile } from "./use-settings-profile";
import { Alert, AlertDescription } from "@/shared/ui/components/alert";
import { Badge } from "@/shared/ui/components/badge";
import { Button } from "@/shared/ui/components/button";

export function SettingsProfile() {
  const { session } = useAppServices();
  const { user } = useAuthSession(session);
  return <SettingsContent key={user?.id} />;
}
function SettingsContent() {
  const { config } = useAppServices();
  const state = useSettingsProfile();
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  if (!state.user || !state.form) {
    return (
      <>
        <section className="flex min-h-96 flex-col items-center justify-center rounded-3xl border bg-card p-5 text-center sm:p-8">
          <div className="max-w-md">
            <Settings
              className="mx-auto mb-5 size-14 rounded-2xl bg-secondary p-3 text-primary"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Sign in to manage settings
            </h1>
            <p className="py-4 text-muted-foreground">
              Profile, avatar, and daily reminder controls require an account.
            </p>
            <Button onClick={() => setIsAuthOpen(true)} type="button">
              Sign in
            </Button>
          </div>
        </section>
        <AuthDialog close={() => setIsAuthOpen(false)} isOpen={isAuthOpen} />
      </>
    );
  }

  const avatarUrl = createAvatarUrl(config.baseUrl, state.form.avatar);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge className="mb-3 gap-2" variant="secondary">
            <Settings aria-hidden="true" />
            Account Settings
          </Badge>
          <Settings
            className="mx-auto mb-5 size-14 rounded-2xl bg-secondary p-3 text-primary"
            aria-hidden="true"
          />
          <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-4xl">
            Tune your learning profile
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Keep your profile fresh and configure reminders for daily practice.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            disabled={state.isSaving}
            onClick={state.reset}
            type="button"
            variant="outline"
          >
            Reset
          </Button>
          <Button
            disabled={state.isSaving || state.isUploading}
            onClick={() => void state.save()}
            type="button"
          >
            {state.isUploading
              ? "Uploading..."
              : state.isSaving
                ? "Saving..."
                : "Save"}
          </Button>
        </div>
      </header>
      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.success ? (
        <Alert variant="success">
          <AlertDescription>{state.success}</AlertDescription>
        </Alert>
      ) : null}
      <fieldset
        disabled={state.isSaving}
        className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]"
      >
        <div className="flex flex-col gap-6">
          <AvatarCard
            avatarUrl={avatarUrl}
            name={state.form.name}
            uploadAvatar={state.uploadAvatar}
          />
          <AccountCard logout={state.logout} user={state.user} />
        </div>
        <div className="flex flex-col gap-6">
          <ProfileForm form={state.form} setForm={state.setForm} />
          <TaskCard form={state.form} setForm={state.setForm} />
        </div>
      </fieldset>
    </div>
  );
}
