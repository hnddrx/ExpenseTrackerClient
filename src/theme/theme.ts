import { createTheme, type PaletteMode } from "@mui/material/styles";

export function buildTheme(mode: PaletteMode) {
  return createTheme({
    palette: {
      mode,
      primary: {
        main: "#2563eb"
      },
      secondary: {
        main: "#16a34a"
      },
      warning: {
        main: "#f59e0b"
      },
      error: {
        main: "#dc2626"
      },
      background: {
        default: mode === "light" ? "#f7f9fc" : "#111827",
        paper: mode === "light" ? "#ffffff" : "#1f2937"
      }
    },
    shape: {
      borderRadius: 8
    },
    typography: {
      fontFamily: [
        "Inter",
        "Segoe UI",
        "Roboto",
        "Helvetica Neue",
        "Arial",
        "sans-serif"
      ].join(",")
    },
    components: {
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: "none"
          }
        }
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true
        },
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 700
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            border: mode === "light" ? "1px solid #e5e7eb" : "1px solid #374151"
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none"
          }
        }
      }
    }
  });
}
