import AutoGraphRoundedIcon from "@mui/icons-material/AutoGraphRounded";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { ChibiMascot } from "../components/ChibiFinanceAssistant";
type AppLogoProps = {
  compact?: boolean;
  inverse?: boolean;
};

export function AppLogo({ compact = false, inverse = false }: AppLogoProps) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      <ChibiMascot mood="happy" />
      {!compact && (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            fontWeight={850}
            noWrap
            sx={{ color: inverse ? "common.white" : "text.primary", letterSpacing: "-0.02em" }}
          >
           MoMo ExpenseTracker
          </Typography>
          <Typography
            variant="caption"
            noWrap
            sx={{ color: inverse ? "rgba(255,255,255,0.66)" : "text.secondary" }}
          >
            Personal finance, simplified
          </Typography>
        </Box>
      )}
    </Box>
  );
}
