import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

type AppLogoProps = {
  compact?: boolean;
};

export function AppLogo({ compact = false }: AppLogoProps) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, minWidth: 0 }}>
      <Box
        sx={{
          width: 38,
          height: 38,
          borderRadius: 1.5,
          display: "grid",
          placeItems: "center",
          color: "common.white",
          bgcolor: "primary.main"
        }}
      >
        <AccountBalanceWalletIcon fontSize="small" />
      </Box>
      {!compact && (
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap>
            ExpenseTracker Pro
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            Budget workspace
          </Typography>
        </Box>
      )}
    </Box>
  );
}
