import type { PaletteMode } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import type { PropsWithChildren } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { buildTheme } from "../theme/theme";
import { getStoredThemeMode, setStoredThemeMode } from "../utils/storage";
import { useAuthContext } from "./AuthContext";

type ColorModeContextValue = {
  mode: PaletteMode;
  toggleMode: () => void;
  setMode: (mode: PaletteMode) => void;
};

const ColorModeContext = createContext<ColorModeContextValue | undefined>(undefined);

export function ColorModeProvider({ children }: PropsWithChildren) {
  const { user } = useAuthContext();
  const userScope = user?.email ?? user?.userId ?? null;
  const [mode, updateMode] = useState<PaletteMode>(() => getStoredThemeMode(user));

  useEffect(() => {
    updateMode(getStoredThemeMode(user));
  }, [user, userScope]);

  const setMode = (nextMode: PaletteMode) => {
    updateMode(nextMode);
    setStoredThemeMode(nextMode, user);
  };

  const value = useMemo<ColorModeContextValue>(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode(mode === "light" ? "dark" : "light")
    }),
    [mode, userScope]
  );

  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorModeContext() {
  const context = useContext(ColorModeContext);

  if (!context) {
    throw new Error("useColorModeContext must be used inside ColorModeProvider.");
  }

  return context;
}
