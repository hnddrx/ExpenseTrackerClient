import AutoGraphRoundedIcon from "@mui/icons-material/AutoGraphRounded";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

type AppLogoProps = {
  compact?: boolean;
  inverse?: boolean;
};

export function AppLogo({ compact = false, inverse = false }: AppLogoProps) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2.25,
          display: "grid",
          placeItems: "center",
          color: "common.white",
          background: "linear-gradient(145deg, #3F7C6F 0%, #235249 100%)",
          boxShadow: "0 8px 18px rgba(35, 82, 73, 0.2)"
        }}
      >
        <AutoGraphRoundedIcon fontSize="small" />
      </Box>
      {!compact && (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            fontWeight={850}
            noWrap
            sx={{ color: inverse ? "common.white" : "text.primary", letterSpacing: "-0.02em" }}
          >
            ExpenseTracker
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
