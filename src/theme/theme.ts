import { alpha, createTheme, type PaletteMode, type Shadows } from "@mui/material/styles";

const lightPalette = {
  primary: "#2F6B5F",
  primaryDark: "#235249",
  secondary: "#C98248",
  background: "#F5F7F4",
  paper: "#FFFFFF",
  text: "#17211D",
  textSecondary: "#66736D",
  divider: "#E2E8E4"
};

const darkPalette = {
  primary: "#79B8A8",
  primaryDark: "#5C9C8D",
  secondary: "#E0A46F",
  background: "#0E1512",
  paper: "#151E1A",
  text: "#F2F7F4",
  textSecondary: "#A8B5AF",
  divider: "#29352F"
};

export function buildTheme(mode: PaletteMode) {
  const colors = mode === "light" ? lightPalette : darkPalette;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
        dark: colors.primaryDark,
        contrastText: "#FFFFFF"
      },
      secondary: {
        main: colors.secondary
      },
      success: {
        main: mode === "light" ? "#2E7D5A" : "#68B58E"
      },
      warning: {
        main: mode === "light" ? "#B7791F" : "#E6B15E"
      },
      error: {
        main: mode === "light" ? "#C75252" : "#E07A7A"
      },
      background: {
        default: colors.background,
        paper: colors.paper
      },
      text: {
        primary: colors.text,
        secondary: colors.textSecondary
      },
      divider: colors.divider
    },
    shape: {
      borderRadius: 16
    },
    typography: {
      fontFamily: [
        "Inter",
        "Manrope",
        "Segoe UI",
        "Roboto",
        "Helvetica Neue",
        "Arial",
        "sans-serif"
      ].join(","),
      h1: { fontWeight: 850, letterSpacing: "-0.04em" },
      h2: { fontWeight: 850, letterSpacing: "-0.035em" },
      h3: { fontWeight: 850, letterSpacing: "-0.03em" },
      h4: { fontWeight: 850, letterSpacing: "-0.025em" },
      h5: { fontWeight: 820, letterSpacing: "-0.02em" },
      h6: { fontWeight: 800, letterSpacing: "-0.015em" },
      button: { fontWeight: 800 },
      subtitle1: { fontWeight: 750 },
      body1: { lineHeight: 1.65 },
      body2: { lineHeight: 1.55 }
    },
    shadows: [
      "none",
      "0 2px 8px rgba(22, 37, 31, 0.04)",
      "0 6px 18px rgba(22, 37, 31, 0.06)",
      "0 10px 28px rgba(22, 37, 31, 0.08)",
      "0 16px 40px rgba(22, 37, 31, 0.09)",
      "0 20px 50px rgba(22, 37, 31, 0.10)",
      ...Array(19).fill("0 22px 60px rgba(22, 37, 31, 0.12)")
    ] as Shadows,
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { scrollBehavior: "smooth" },
          body: {
            minWidth: 320,
            backgroundColor: colors.background,
            overscrollBehaviorX: "none",
            backgroundImage:
              mode === "light"
                ? "radial-gradient(circle at 100% 0%, rgba(47, 107, 95, 0.06), transparent 28rem)"
                : "radial-gradient(circle at 100% 0%, rgba(121, 184, 168, 0.07), transparent 28rem)"
          },
          "*": {
            scrollbarWidth: "thin",
            scrollbarColor: `${alpha(colors.textSecondary, 0.35)} transparent`
          },
          "*::-webkit-scrollbar": { width: 8, height: 8 },
          "*::-webkit-scrollbar-thumb": {
            backgroundColor: alpha(colors.textSecondary, 0.3),
            borderRadius: 999
          },
          ".mobile-card-table .table-group-row td": {
            backgroundColor: alpha(colors.primary, mode === "light" ? 0.055 : 0.1),
            borderTop: `1px solid ${alpha(colors.primary, 0.18)}`,
            borderBottom: `1px solid ${alpha(colors.primary, 0.18)}`
          },
          "@media (max-width: 899.95px)": {
            ".mobile-card-table": {
              display: "block",
              width: "100%"
            },
            ".mobile-card-table thead": {
              display: "none"
            },
            ".mobile-card-table tbody": {
              display: "grid",
              gap: 14,
              width: "100%"
            },
            ".mobile-card-table tbody tr": {
              display: "flex",
              flexDirection: "column",
              position: "relative",
              minWidth: 0,
              WebkitTapHighlightColor: "transparent",
              padding: "16px",
              border: `1px solid ${colors.divider}`,
              borderRadius: 18,
              backgroundColor: colors.paper,
              boxShadow: mode === "light" ? "0 8px 24px rgba(22, 37, 31, 0.055)" : "none",
              transition: "transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease"
            },
            ".mobile-card-table tbody tr:active": {
              transform: "scale(0.995)"
            },
            ".mobile-card-table tbody tr.table-group-row": {
              display: "block",
              padding: 0,
              border: 0,
              borderRadius: 14,
              boxShadow: "none",
              backgroundColor: "transparent"
            },
            ".mobile-card-table tbody tr.table-group-row:active": {
              transform: "none"
            },
            ".mobile-card-table tbody tr.table-group-row td": {
              display: "block",
              minHeight: 0,
              padding: "12px 14px",
              border: `1px solid ${alpha(colors.primary, 0.18)}`,
              borderRadius: 14,
              backgroundColor: alpha(colors.primary, mode === "light" ? 0.055 : 0.1)
            },
            ".mobile-card-table tbody tr.table-group-row td::before": {
              display: "none"
            },
            ".mobile-card-table tbody td": {
              display: "grid",
              gridTemplateColumns: "minmax(104px, 0.42fr) minmax(0, 1fr)",
              alignItems: "center",
              gap: 12,
              width: "100%",
              minHeight: 40,
              padding: "8px 0",
              borderBottom: `1px solid ${alpha(colors.divider, 0.72)}`,
              textAlign: "left !important",
              overflowWrap: "anywhere"
            },
            ".mobile-card-table tbody td:last-of-type": {
              borderBottom: 0
            },
            ".mobile-card-table tbody td[data-mobile='hide']": {
              display: "none"
            },
            ".mobile-card-table tbody td::before": {
              content: "attr(data-label)",
              color: colors.textSecondary,
              fontSize: "0.68rem",
              fontWeight: 850,
              letterSpacing: "0.055em",
              lineHeight: 1.25,
              textTransform: "uppercase"
            },
            ".mobile-card-table tbody td[data-mobile='primary']": {
              display: "block",
              order: -20,
              minHeight: 0,
              paddingTop: 0,
              paddingBottom: 12
            },
            ".mobile-card-table tbody td[data-mobile='primary']::before": {
              display: "none"
            },
            ".mobile-card-table tbody td[data-mobile='primary'] .MuiTypography-root": {
              fontSize: "1rem",
              lineHeight: 1.35
            },
            ".mobile-card-table tbody td[data-mobile='amount']": {
              order: -10,
              minHeight: 48
            },
            ".mobile-card-table tbody td[data-mobile='amount'] > *:last-child, .mobile-card-table tbody td[data-mobile='amount']": {
              fontSize: "1.02rem",
              fontWeight: 900
            },
            ".mobile-card-table tbody td[data-mobile='actions']": {
              display: "flex",
              order: 20,
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: 8,
              paddingTop: 12
            },
            ".mobile-card-table tbody td[data-mobile='actions']::before": {
              display: "none"
            },
            ".mobile-card-table tbody td[data-label='Actions'] .MuiStack-root": {
              flexWrap: "wrap",
              justifyContent: "flex-start"
            },
            ".mobile-card-table tbody td[data-label='Actions'] .MuiIconButton-root": {
              width: 42,
              height: 42,
              border: `1px solid ${colors.divider}`,
              backgroundColor: alpha(colors.text, mode === "light" ? 0.015 : 0.04)
            },
            ".mobile-card-table tbody td[data-mobile='actions'] .MuiButton-root": {
              minWidth: 0,
              minHeight: 42,
              paddingInline: 10
            },
            ".mobile-card-table .mobile-wrap-text": {
              whiteSpace: "normal !important",
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden"
            },
            ".responsive-table-shell": {
              overflow: "visible !important"
            }
          },
          "@media (max-width: 419.95px)": {
            ".mobile-card-table tbody tr": {
              padding: "15px"
            },
            ".mobile-card-table tbody td": {
              gridTemplateColumns: "minmax(88px, 0.38fr) minmax(0, 1fr)",
              gap: 10,
              padding: "8px 0"
            },
            ".mobile-card-table tbody td::before": {
              fontSize: "0.64rem"
            },
            ".mobile-card-table tbody td .MuiTypography-root": {
              maxWidth: "100%"
            },
            ".mobile-card-table tbody td[data-mobile='primary']": {
              paddingBottom: 12
            }
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: "none",
            backgroundImage: "none",
            backdropFilter: "blur(18px)",
            backgroundColor: alpha(colors.paper, 0.84)
          }
        }
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true
        },
        styleOverrides: {
          root: {
            minHeight: 42,
            borderRadius: 12,
            textTransform: "none",
            fontWeight: 800,
            paddingInline: 18
          },
          sizeSmall: {
            minHeight: 36,
            borderRadius: 10
          },
          contained: {
            boxShadow: "none",
            "&:hover": {
              boxShadow: `0 8px 18px ${alpha(colors.primary, 0.2)}`
            }
          }
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 12
          }
        }
      },
      MuiTablePagination: {
        styleOverrides: {
          root: {
            borderTop: `1px solid ${colors.divider}`
          },
          toolbar: {
            paddingLeft: 8,
            paddingRight: 8,
            "@media (max-width: 599.95px)": {
              minHeight: 58,
              flexWrap: "nowrap",
              justifyContent: "flex-end",
              columnGap: 4
            }
          },
          spacer: {
            "@media (max-width: 599.95px)": { display: "none" }
          },
          selectLabel: {
            "@media (max-width: 599.95px)": { display: "none" }
          },
          select: {
            "@media (max-width: 599.95px)": { marginRight: 6 }
          },
          displayedRows: {
            marginLeft: 0,
            "@media (max-width: 599.95px)": { marginLeft: "auto" }
          },
          actions: {
            marginLeft: 4
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            border: `1px solid ${colors.divider}`,
            backgroundImage: "none",
            boxShadow: mode === "light" ? "0 5px 22px rgba(22, 37, 31, 0.045)" : "none"
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          rounded: {
            borderRadius: 20
          },
          root: {
            backgroundImage: "none"
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            border: `1px solid ${colors.divider}`,
            borderRadius: 24,
            boxShadow: "0 24px 80px rgba(12, 24, 19, 0.24)",
            "@media (max-width: 599.95px)": {
              margin: 12,
              width: "calc(100% - 24px)",
              maxHeight: "calc(100% - 24px)"
            },
            "&.MuiDialog-paperFullScreen": {
              margin: 0,
              width: "100%",
              maxHeight: "none",
              borderRadius: 0
            }
          }
        }
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontWeight: 850,
            padding: "24px 24px 12px",
            "@media (max-width: 599.95px)": {
              padding: "18px 18px 10px"
            }
          }
        }
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            "@media (max-width: 599.95px)": {
              padding: "16px 18px"
            }
          }
        }
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            "@media (max-width: 599.95px)": {
              position: "sticky",
              bottom: 0,
              zIndex: 1,
              gap: 8,
              padding: "12px 18px calc(12px + env(safe-area-inset-bottom))",
              borderTop: `1px solid ${colors.divider}`,
              backgroundColor: colors.paper,
              "& > :not(style) ~ :not(style)": { marginLeft: 0 },
              "& .MuiButton-root": {
                flex: "1 1 132px",
                minWidth: 0
              }
            }
          }
        }
      },
      MuiTextField: {
        defaultProps: {
          size: "small"
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: mode === "light" ? "#FBFCFB" : alpha("#FFFFFF", 0.025),
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: alpha(colors.primary, 0.55)
            }
          }
        }
      },
      MuiSelect: {
        defaultProps: {
          size: "small"
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 9,
            fontWeight: 750
          }
        }
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            color: colors.textSecondary,
            fontSize: "0.75rem",
            fontWeight: 850,
            letterSpacing: "0.045em",
            textTransform: "uppercase",
            borderBottom: `1px solid ${colors.divider}`,
            whiteSpace: "nowrap"
          },
          body: {
            borderBottom: `1px solid ${alpha(colors.divider, 0.75)}`
          },
          root: {
            padding: "15px 16px"
          }
        }
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&:last-of-type td": { borderBottom: 0 },
            "&.MuiTableRow-hover:hover": {
              backgroundColor: alpha(colors.primary, mode === "light" ? 0.035 : 0.06)
            }
          }
        }
      },
      MuiTooltip: {
        defaultProps: {
          arrow: true
        },
        styleOverrides: {
          tooltip: {
            borderRadius: 9,
            fontSize: "0.75rem"
          }
        }
      },
      MuiBottomNavigation: {
        styleOverrides: {
          root: {
            height: 68,
            backgroundColor: alpha(colors.paper, 0.96)
          }
        }
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: {
            minWidth: 54,
            paddingInline: 4,
            color: colors.textSecondary,
            "&.Mui-selected": {
              color: colors.primary
            }
          },
          label: {
            fontSize: "0.66rem",
            fontWeight: 750,
            "&.Mui-selected": {
              fontSize: "0.66rem"
            }
          }
        }
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 14
          }
        }
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            height: 8,
            borderRadius: 999
          },
          bar: {
            borderRadius: 999
          }
        }
      }
    }
  });
}
