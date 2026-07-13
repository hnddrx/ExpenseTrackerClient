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
    <Box sx={{ minHeight: 220, display: "grid", placeItems: "center" }}>
      <Stack spacing={1.5} alignItems="center">
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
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
        py: 5,
        px: 3,
        display: "grid",
        placeItems: "center",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        bgcolor: "background.paper"
      }}
    >
      <Stack spacing={2} alignItems="center">
        <Typography color="text.secondary" fontWeight={700}>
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
