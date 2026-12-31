import { useAppServices } from "@/app/use-app-services";
import { useRef, useState, type ChangeEvent } from "react";
import { useAuthSession } from "../auth";
import { getAvatarFileError } from "./avatar-file";
import {
  type SettingsForm,
  SettingsFormSchema,
  createSettingsForm,
  createUserUpdate,
} from "./settings-form";

export function useSettingsProfile() {
  const { api, session } = useAppServices();
  const { user } = useAuthSession(session);
  const [form, setForm] = useState<SettingsForm | null>(() =>
    user ? createSettingsForm(user) : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const uploadVersion = useRef(0);
  const [isUploading, setIsUploading] = useState(false);
  const reset = () => {
    uploadVersion.current++;
    setIsUploading(false);
    setError(null);
    setSuccess(null);
    setForm(user ? createSettingsForm(user) : null);
  };

  const save = async () => {
    if (!form || isSaving || isUploading) return;
    setError(null);
    setSuccess(null);
    const result = SettingsFormSchema.safeParse(form);
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Invalid profile data.");
      return;
    }

    setIsSaving(true);
    try {
      const update = await api.user.updateUser(createUserUpdate(result.data));
      session.updateUser(update);
      const saved = session.getState().user;
      if (saved && saved.id === user?.id) setForm(createSettingsForm(saved));
      setSuccess("Profile updated.");
    } catch {
      setError("Unable to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const uploadAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = Array.from(event.target.files ?? [])[0];
    if (!file || isSaving) return;
    event.target.value = "";
    const version = ++uploadVersion.current;
    setIsUploading(false);
    setError(null);
    setSuccess(null);
    const fileError = getAvatarFileError(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setIsUploading(true);
    const body = new FormData();
    body.append("file", file);
    try {
      const result = await api.user.uploadAvatar(body);
      if (version !== uploadVersion.current) return;
      setForm((current) =>
        current ? { ...current, avatar: result.databaseUrl } : current,
      );
    } catch {
      if (version === uploadVersion.current)
        setError("Unable to upload avatar.");
    } finally {
      if (version === uploadVersion.current) setIsUploading(false);
    }
  };

  return {
    error,
    form,
    isSaving,
    isUploading,
    logout: session.logout,
    reset,
    save,
    setForm,
    success,
    uploadAvatar,
    user,
  };
}
