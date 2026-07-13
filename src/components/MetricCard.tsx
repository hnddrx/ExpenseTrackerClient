import type { ReactNode } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";

type MetricCardProps = {
  title: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
  tone?: "primary" | "success" | "warning" | "error" | "neutral";
};

const toneColors = {
  primary: "primary.main",
  success: "secondary.main",
  warning: "warning.main",
  error: "error.main",
  neutral: "text.secondary"
} as const;

export function MetricCard({
  title,
  value,
  helper,
  icon,
  tone = "primary"
}: MetricCardProps) {
  return (
    <Card elevation={0}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Typography variant="body2" color="text.secondary" fontWeight={700}>
              {title}
            </Typography>
            {icon && (
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: 1,
                  display: "grid",
                  placeItems: "center",
                  color: toneColors[tone],
                  bgcolor: "action.hover"
                }}
              >
                {icon}
              </Box>
            )}
          </Stack>
          <Box>
            <Typography variant="h4" component="p" fontWeight={900}>
              {value}
            </Typography>
            {helper && (
              <Typography variant="caption" color="text.secondary">
                {helper}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
