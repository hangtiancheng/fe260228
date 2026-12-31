import { z } from "zod";
import { WebUserSchema } from "../../shared/api/user-schema";
import type { AuthSessionState } from "./auth-session.types";

const STORAGE_KEY = "ai-en.auth-session";

const AuthSessionStateSchema = z.object({
  user: WebUserSchema.nullable(),
});

export function loadAuthSessionState(): AuthSessionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return AuthSessionStateSchema.parse(JSON.parse(raw));
  } catch {
    /* Storage may be blocked or contain a stale session. */
  }
  return { user: null };
}
export function saveAuthSessionState(state: AuthSessionState): void {
  try {
    if (!state.user) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Keep the in-memory session when storage is unavailable. */
  }
}
