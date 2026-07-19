import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Component, type ErrorInfo, type PropsWithChildren } from "react";

type AppErrorBoundaryState = {
  hasError: boolean;
};

export class AppErrorBoundary extends Component<
  PropsWithChildren,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("The application could not render the current view.", error, info);
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", p: 2 }}>
        <Paper variant="outlined" sx={{ width: "100%", maxWidth: 480, p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5} alignItems="flex-start">
            <Box sx={{ color: "error.main", display: "flex" }}>
              <ErrorOutlineRoundedIcon sx={{ fontSize: 40 }} />
            </Box>
            <Stack spacing={0.75}>
              <Typography variant="h5">This page needs a quick refresh</Typography>
              <Typography color="text.secondary">
                Your data is safe. Reload the latest version of MoMo Expense Tracker and try again.
              </Typography>
            </Stack>
            <Button variant="contained" onClick={() => window.location.reload()}>
              Reload app
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }
}
