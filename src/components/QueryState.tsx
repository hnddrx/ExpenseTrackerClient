import InboxRoundedIcon from "@mui/icons-material/InboxRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { getApiErrorMessage } from "../utils/formatters";

type LoadingStateProps = {
  label?: string;
};

export function LoadingState({ label = "Loading" }: LoadingStateProps) {
  return (
    <Box sx={{ minHeight: 260, display: "grid", placeItems: "center" }}>
      <Stack spacing={1.75} alignItems="center">
        <CircularProgress size={30} thickness={4.5} />
        <Typography variant="body2" color="text.secondary" fontWeight={700}>
          {label}
        </Typography>
      </Stack>
    </Box>
  );
}

type ErrorStateProps = {
  error: unknown;
};

export function ErrorState({ error }: ErrorStateProps) {
  return <Alert severity="error">{getApiErrorMessage(error)}</Alert>;
}

type EmptyStateProps = {
  title: string;
  action?: ReactNode;
};

export function EmptyState({ title, action }: EmptyStateProps) {
  return (
    <Box
      sx={{
        py: 5.5,
        px: 3,
        display: "grid",
        placeItems: "center",
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "action.hover",
        backgroundImage: "linear-gradient(145deg, transparent, rgba(47,107,95,0.035))"
      }}
    >
      <Stack spacing={2} alignItems="center" textAlign="center">
        <Box
          sx={{
            width: 48,
            height: 48,
            display: "grid",
            placeItems: "center",
            borderRadius: 2.5,
            bgcolor: "background.paper",
            color: "text.secondary",
            border: 1,
            borderColor: "divider"
          }}
        >
          <InboxRoundedIcon />
        </Box>
        <Typography color="text.secondary" fontWeight={750}>
          {title}
        </Typography>
        {action}
      </Stack>
    </Box>
  );
}

type RetryButtonProps = {
  onClick: () => void;
};

export function RetryButton({ onClick }: RetryButtonProps) {
  return (
    <Button variant="outlined" onClick={onClick}>
      Retry
    </Button>
  );
}
