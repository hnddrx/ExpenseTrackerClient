import type { PaletteMode } from "@mui/material";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import type { PropsWithChildren } from "react";
import { createContext, useContext, useMemo, useState } from "react";
import { buildTheme } from "../theme/theme";
import { getStoredThemeMode, setStoredThemeMode } from "../utils/storage";

type ColorModeContextValue = {
  mode: PaletteMode;
  toggleMode: () => void;
  setMode: (mode: PaletteMode) => void;
};

const ColorModeContext = createContext<ColorModeContextValue | undefined>(
  undefined
);

export function ColorModeProvider({ children }: PropsWithChildren) {
  const [mode, updateMode] = useState<PaletteMode>(() => getStoredThemeMode());

  const setMode = (nextMode: PaletteMode) => {
    updateMode(nextMode);
    setStoredThemeMode(nextMode);
  };

  const value = useMemo<ColorModeContextValue>(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode(mode === "light" ? "dark" : "light")
    }),
    [mode]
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
