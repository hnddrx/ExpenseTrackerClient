import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";

type MetricCardProps = {
  title: string;
  value: string;
  helper?: string;
  icon?: ReactNode;
  tone?: "primary" | "success" | "warning" | "error" | "neutral";
};

export function MetricCard({
  title,
  value,
  helper,
  icon,
  tone = "primary"
}: MetricCardProps) {
  const theme = useTheme();
  const toneColor =
    tone === "neutral"
      ? theme.palette.text.secondary
      : theme.palette[tone === "primary" ? "primary" : tone].main;

  return (
    <Card elevation={0} sx={{ height: "100%", position: "relative", overflow: "hidden" }}>
      <Box
        sx={{
          position: "absolute",
          width: 96,
          height: 96,
          borderRadius: "50%",
          bgcolor: alpha(toneColor, 0.07),
          top: -44,
          right: -30
        }}
      />
      <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, "&:last-child": { pb: { xs: 2.25, sm: 2.5 } } }}>
        <Stack spacing={2.25}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Typography variant="body2" color="text.secondary" fontWeight={750}>
              {title}
            </Typography>
            {icon && (
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2.25,
                  display: "grid",
                  placeItems: "center",
                  color: toneColor,
                  bgcolor: alpha(toneColor, 0.1)
                }}
              >
                {icon}
              </Box>
            )}
          </Stack>
          <Box>
            <Typography
              variant="h4"
              component="p"
              fontWeight={850}
              sx={{ fontSize: { xs: "1.65rem", sm: "1.9rem" }, letterSpacing: "-0.035em" }}
            >
              {value}
            </Typography>
            {helper && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                {helper}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
