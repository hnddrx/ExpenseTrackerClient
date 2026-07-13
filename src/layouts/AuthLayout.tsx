import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Outlet } from "react-router-dom";
import { AppLogo } from "../components/AppLogo";

export function AuthLayout() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(0, 0.95fr) minmax(420px, 1.05fr)" },
        bgcolor: "background.default"
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 5,
          color: "common.white",
          bgcolor: "#1e3a8a"
        }}
      >
        <AppLogo />
        <Stack spacing={2} sx={{ maxWidth: 460 }}>
          <Typography variant="h3" component="p" fontWeight={900}>
            Expense clarity without the spreadsheet fog.
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.78)" }}>
            Track spending, budgets, and trends against the existing ASP.NET Core API.
          </Typography>
        </Stack>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.72)" }}>
          API base: /api
        </Typography>
      </Box>
      <Box sx={{ display: "grid", placeItems: "center", p: { xs: 2, sm: 4 } }}>
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 460,
            p: { xs: 3, sm: 4 },
            border: 1,
            borderColor: "divider"
          }}
        >
          <Stack spacing={3}>
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <AppLogo />
            </Box>
            <Outlet />
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
