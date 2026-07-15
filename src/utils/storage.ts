import type { PaletteMode } from "@mui/material";
import type { AuthUser } from "../types/auth";

const namespace = "expense-tracker";
const authTokenKey = `${namespace}:auth-token`;
const activeUserScopeKey = `${namespace}:active-user-scope`;
const guestThemeModeKey = `${namespace}:guest:theme-mode`;

const legacyPreferenceKeys = [
  `${namespace}:display-name`,
  `${namespace}:profile-image`,
  `${namespace}:report-chart-settings`,
  `${namespace}:theme-mode`,
  `${namespace}:currency`
];

export type UserStorageIdentity = AuthUser | string | null | undefined;

function normalizeScope(value?: string | null) {
  return value?.trim().toLowerCase() || null;
}

export function getUserScope(identity?: UserStorageIdentity) {
  if (typeof identity === "string") {
    return normalizeScope(identity);
  }

  if (identity) {
    return normalizeScope(identity.email) ?? normalizeScope(identity.userId);
  }

  return normalizeScope(sessionStorage.getItem(activeUserScopeKey));
}

function buildUserKey(key: string, identity?: UserStorageIdentity) {
  const scope = getUserScope(identity);
  return scope ? `${namespace}:user:${encodeURIComponent(scope)}:${key}` : null;
}

export function setActiveUserScope(user: AuthUser | null) {
  const scope = getUserScope(user);

  if (scope) {
    sessionStorage.setItem(activeUserScopeKey, scope);
  } else {
    sessionStorage.removeItem(activeUserScopeKey);
  }
}

export function clearActiveUserScope() {
  sessionStorage.removeItem(activeUserScopeKey);
}

export function clearLegacyGlobalPreferences() {
  legacyPreferenceKeys.forEach((key) => localStorage.removeItem(key));
}

export function getUserScopedItem(key: string, identity?: UserStorageIdentity) {
  const storageKey = buildUserKey(key, identity);
  return storageKey ? localStorage.getItem(storageKey) : null;
}

export function setUserScopedItem(
  key: string,
  value: string,
  identity?: UserStorageIdentity
) {
  const storageKey = buildUserKey(key, identity);

  if (storageKey) {
    localStorage.setItem(storageKey, value);
  }
}

export function removeUserScopedItem(key: string, identity?: UserStorageIdentity) {
  const storageKey = buildUserKey(key, identity);

  if (storageKey) {
    localStorage.removeItem(storageKey);
  }
}

export function getStoredToken() {
  return localStorage.getItem(authTokenKey);
}

export function setStoredToken(token: string) {
  localStorage.setItem(authTokenKey, token);
}

export function clearStoredToken() {
  localStorage.removeItem(authTokenKey);
}

export function getStoredThemeMode(identity?: UserStorageIdentity): PaletteMode {
  const scopedMode = getUserScopedItem("theme-mode", identity);
  const mode = scopedMode ?? (!getUserScope(identity) ? localStorage.getItem(guestThemeModeKey) : null);
  return mode === "dark" ? "dark" : "light";
}

export function setStoredThemeMode(mode: PaletteMode, identity?: UserStorageIdentity) {
  if (getUserScope(identity)) {
    setUserScopedItem("theme-mode", mode, identity);
  } else {
    localStorage.setItem(guestThemeModeKey, mode);
  }
}
