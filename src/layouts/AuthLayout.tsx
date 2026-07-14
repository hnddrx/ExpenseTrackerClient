import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import { Outlet } from "react-router-dom";
import { AppLogo } from "../components/AppLogo";

const featureItems = [
  { icon: <InsightsRoundedIcon fontSize="small" />, label: "Clear spending insights" },
  { icon: <SavingsRoundedIcon fontSize="small" />, label: "Budgets and goals in one place" },
  { icon: <LockRoundedIcon fontSize="small" />, label: "Your financial workspace" }
];

export function AuthLayout() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.08fr) minmax(460px, 0.92fr)" },
        bgcolor: "background.default"
      }}
    >
      <Box
        sx={{
          display: { xs: "none", lg: "flex" },
          position: "relative",
          overflow: "hidden",
          flexDirection: "column",
          justifyContent: "space-between",
          p: { lg: 5, xl: 7 },
          color: "common.white",
          background: "linear-gradient(145deg, #173B34 0%, #2F6B5F 58%, #487F73 100%)"
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.055)",
            top: -240,
            right: -170
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 360,
            height: 360,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.12)",
            bottom: -180,
            left: -80
          }}
        />

        <Box sx={{ position: "relative", zIndex: 1 }}>
          <AppLogo inverse />
        </Box>

        <Stack spacing={4.5} sx={{ maxWidth: 620, position: "relative", zIndex: 1 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <AutoAwesomeRoundedIcon sx={{ color: "#F1C18D" }} />
              <Typography variant="overline" fontWeight={850} sx={{ letterSpacing: "0.12em" }}>
                Simple money management
              </Typography>
            </Stack>
            <Typography
              variant="h2"
              component="p"
              fontWeight={850}
              sx={{ fontSize: { lg: "3.3rem", xl: "4rem" }, lineHeight: 1.04, letterSpacing: "-0.055em" }}
            >
              Understand your money without the clutter.
            </Typography>
            <Typography variant="h6" sx={{ color: "rgba(255,255,255,0.72)", fontWeight: 500, maxWidth: 540 }}>
              Track activity, plan smarter, and keep every financial goal visible in one calm workspace.
            </Typography>
          </Stack>

          <Stack direction="row" flexWrap="wrap" gap={1.25}>
            {featureItems.map((item) => (
              <Stack
                key={item.label}
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  px: 1.5,
                  py: 1,
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.14)",
                  bgcolor: "rgba(255,255,255,0.07)"
                }}
              >
                {item.icon}
                <Typography variant="body2" fontWeight={750}>
                  {item.label}
                </Typography>
              </Stack>
            ))}
          </Stack>

          <Paper
            elevation={0}
            sx={{
              maxWidth: 520,
              p: 2,
              color: "common.white",
              border: "1px solid rgba(255,255,255,0.16)",
              bgcolor: "rgba(255,255,255,0.1)",
              backdropFilter: "blur(18px)"
            }}
          >
            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.66)" }}>
                    Monthly balance
                  </Typography>
                  <Typography variant="h4" fontWeight={850}>
                    $8,420.50
                  </Typography>
                </Box>
                <Box
                  sx={{
                    px: 1.25,
                    py: 0.75,
                    borderRadius: 999,
                    bgcolor: "rgba(151, 230, 190, 0.16)",
                    color: "#B8F0D3",
                    fontSize: "0.8rem",
                    fontWeight: 850
                  }}
                >
                  +12.4%
                </Box>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ height: 86 }}>
                {[38, 52, 44, 68, 58, 78, 72, 88, 82, 96].map((height, index) => (
                  <Box
                    key={`${height}-${index}`}
                    sx={{
                      flex: 1,
                      height: `${height}%`,
                      borderRadius: "8px 8px 3px 3px",
                      bgcolor: index === 9 ? "#F1C18D" : alpha("#FFFFFF", 0.22)
                    }}
                  />
                ))}
              </Stack>
            </Stack>
          </Paper>
        </Stack>

        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.62)", position: "relative", zIndex: 1 }}>
          Designed for focused, everyday financial decisions.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          placeItems: "center",
          p: { xs: 2, sm: 4, lg: 5 },
          position: "relative"
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 470,
            p: { xs: 2.5, sm: 4 },
            border: 1,
            borderColor: "divider",
            boxShadow: { xs: "none", sm: "0 22px 70px rgba(22, 37, 31, 0.08)" }
          }}
        >
          <Stack spacing={3.5}>
            <Box sx={{ display: { xs: "block", lg: "none" } }}>
              <AppLogo />
            </Box>
            <Outlet />
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
