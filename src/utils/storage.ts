import type { PaletteMode } from "@mui/material";

const authTokenKey = "expense-tracker:auth-token";
const themeModeKey = "expense-tracker:theme-mode";

export function getStoredToken() {
  return localStorage.getItem(authTokenKey);
}

export function setStoredToken(token: string) {
  localStorage.setItem(authTokenKey, token);
}

export function clearStoredToken() {
  localStorage.removeItem(authTokenKey);
}

export function getStoredThemeMode(): PaletteMode {
  const mode = localStorage.getItem(themeModeKey);
  return mode === "dark" ? "dark" : "light";
}

export function setStoredThemeMode(mode: PaletteMode) {
  localStorage.setItem(themeModeKey, mode);
}
