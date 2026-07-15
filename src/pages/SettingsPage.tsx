import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CurrencyExchangeRoundedIcon from "@mui/icons-material/CurrencyExchangeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import DashboardCustomizeRoundedIcon from "@mui/icons-material/DashboardCustomizeRounded";
import DeleteSweepRoundedIcon from "@mui/icons-material/DeleteSweepRounded";
import InstallMobileRoundedIcon from "@mui/icons-material/InstallMobileRounded";
import IosShareRoundedIcon from "@mui/icons-material/IosShareRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import PlayCircleOutlineRoundedIcon from "@mui/icons-material/PlayCircleOutlineRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import SmartphoneRoundedIcon from "@mui/icons-material/SmartphoneRounded";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import {
  currencyOptions,
  type CurrencyCode,
  type DashboardWidgetKey
} from "../contexts/PreferencesContext";
import { useColorMode } from "../hooks/useColorMode";
import { usePreferences } from "../hooks/usePreferences";
import { usePwaInstall } from "../hooks/usePwaInstall";
import { formatCurrency } from "../utils/formatters";

type InstallNotice = {
  severity: "success" | "info" | "warning";
  message: string;
} | null;

const widgetOptions: Array<{
  key: DashboardWidgetKey;
  title: string;
  description: string;
}> = [
  {
    key: "budgetPulse",
    title: "Budget pulse",
    description: "See monthly budget usage, remaining allowance, and overspending risk."
  },
  {
    key: "upcomingPayments",
    title: "Upcoming payments",
    description: "Preview recurring expenses and a safer balance after upcoming bills."
  },
  {
    key: "goalProgress",
    title: "Goal progress",
    description: "Keep your savings targets visible without opening the goals page."
  },
  {
    key: "recentActivity",
    title: "Recent activity",
    description: "Show your latest transactions directly on the dashboard."
  }
];

export function SettingsPage() {
  const theme = useTheme();
  const { mode, setMode } = useColorMode();
  const {
    currency,
    setCurrency,
    currencyOption,
    showFinanceAssistant,
    setShowFinanceAssistant,
    dashboardWidgets,
    setDashboardWidget,
    setOnboardingCompleted,
    resetPreferences
  } = usePreferences();
  const { canInstall, isInstalled, isIos, isSupported, requestInstall } = usePwaInstall();
  const [draftCurrency, setDraftCurrency] = useState<CurrencyCode>(currency);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [installNotice, setInstallNotice] = useState<InstallNotice>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const hasChanges = draftCurrency !== currency;
  const previewOption =
    currencyOptions.find((option) => option.code === draftCurrency) ?? currencyOptions[0];

  useEffect(() => setDraftCurrency(currency), [currency]);

  const handleSave = () => {
    setCurrency(draftCurrency);
    setNotice("Currency preference saved for your account.");
  };

  const handleInstall = async () => {
    setInstallNotice(null);
    setIsInstalling(true);

    try {
      const result = await requestInstall();

      if (result === "accepted") {
        setInstallNotice({ severity: "success", message: "Installation started. The app will appear on your home screen or app launcher." });
      } else if (result === "dismissed") {
        setInstallNotice({ severity: "info", message: "Installation was cancelled. You can try again anytime." });
      } else if (result === "ios-instructions") {
        setShowIosGuide(true);
      } else if (result === "installed") {
        setInstallNotice({ severity: "success", message: "ExpenseTracker is already installed on this device." });
      } else {
        setInstallNotice({
          severity: "warning",
          message: "The install prompt is not available yet. Open this app through HTTPS in Chrome or Edge, then return to Settings."
        });
      }
    } finally {
      setIsInstalling(false);
    }
  };

  const handleReset = () => {
    resetPreferences();
    setMode("light");
    setDraftCurrency("USD");
    setResetOpen(false);
    setNotice("Your account preferences were reset. Financial records were not changed.");
  };

  return (
    <>
      <PageHeader title="Settings" eyebrow="Personalize your money workspace" />

      <Box sx={{ maxWidth: 980 }}>
        <Stack spacing={2}>
          {notice && <Alert severity="success" onClose={() => setNotice(null)}>{notice}</Alert>}

          <Alert severity="info">
            Profile, currency, theme, walkthrough status, report layout, and dashboard choices are saved separately for each signed-in user on this browser.
          </Alert>

          <SectionCard title="Appearance" subtitle="Choose a comfortable look for this account.">
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
              <Avatar
                variant="rounded"
                sx={{ width: 54, height: 54, bgcolor: "primary.main", borderRadius: 3 }}
              >
                {mode === "light" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={900}>Color mode</Typography>
                <Typography variant="body2" color="text.secondary">
                  Your theme follows your account instead of the last person who used the device.
                </Typography>
              </Box>
              <ToggleButtonGroup
                exclusive
                value={mode}
                onChange={(_, value) => value && setMode(value)}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                <ToggleButton value="light" sx={{ flex: 1 }}>
                  <LightModeRoundedIcon sx={{ mr: 1 }} /> Light
                </ToggleButton>
                <ToggleButton value="dark" sx={{ flex: 1 }}>
                  <DarkModeRoundedIcon sx={{ mr: 1 }} /> Dark
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </SectionCard>

          <SectionCard title="Currency" subtitle="Choose how monetary amounts are formatted throughout the app.">
            <Stack spacing={3}>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
                <Avatar sx={{ width: 54, height: 54, bgcolor: "primary.main", fontWeight: 900 }}>
                  {previewOption.symbol}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography fontWeight={900}>Display currency</Typography>
                  <Typography variant="body2" color="text.secondary">
                    This changes symbols and number formatting only. It does not convert stored values or API data.
                  </Typography>
                </Box>
              </Stack>

              <FormControl fullWidth>
                <InputLabel id="currency-setting-label">Currency</InputLabel>
                <Select
                  labelId="currency-setting-label"
                  label="Currency"
                  value={draftCurrency}
                  onChange={(event) => setDraftCurrency(event.target.value as CurrencyCode)}
                >
                  {currencyOptions.map((option) => (
                    <MenuItem key={option.code} value={option.code}>
                      <Stack direction="row" spacing={1.25} alignItems="center" width="100%">
                        <Typography sx={{ minWidth: 32 }} fontWeight={900}>{option.symbol}</Typography>
                        <Typography sx={{ flex: 1 }}>{option.label}</Typography>
                        <Chip size="small" label={option.code} variant="outlined" />
                      </Stack>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box sx={{ p: 2.25, border: 1, borderColor: "divider", borderRadius: 3, bgcolor: "background.default" }}>
                <Typography variant="caption" color="text.secondary" fontWeight={800}>PREVIEW</Typography>
                <Typography variant="h4" fontWeight={900} sx={{ mt: 0.5 }}>
                  {formatCurrency(123456.78, draftCurrency)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Current app currency: {currencyOption.label} ({currencyOption.code})
                </Typography>
              </Box>

              <Stack direction="row" justifyContent="flex-end">
                <Button
                  variant="contained"
                  startIcon={hasChanges ? <SaveRoundedIcon /> : <CurrencyExchangeRoundedIcon />}
                  disabled={!hasChanges}
                  onClick={handleSave}
                  sx={{ width: { xs: "100%", sm: "auto" } }}
                >
                  Save currency
                </Button>
              </Stack>
            </Stack>
          </SectionCard>

          <SectionCard
            title="Dashboard experience"
            subtitle="Keep the dashboard focused on the information that helps you make decisions."
          >
            <Stack spacing={1}>
              <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                <FormControlLabel
                  sx={{ m: 0, width: "100%", justifyContent: "space-between", gap: 2 }}
                  labelPlacement="start"
                  control={<Switch checked={showFinanceAssistant} onChange={(_, checked) => setShowFinanceAssistant(checked)} />}
                  label={
                    <Box>
                      <Typography fontWeight={900}>Finance buddy</Typography>
                      <Typography variant="body2" color="text.secondary">Show contextual insights and friendly guidance.</Typography>
                    </Box>
                  }
                />
              </Box>

              {widgetOptions.map((option) => (
                <Box key={option.key} sx={{ p: 1.5, borderRadius: 2.5, border: 1, borderColor: "divider" }}>
                  <FormControlLabel
                    sx={{ m: 0, width: "100%", justifyContent: "space-between", gap: 2 }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={dashboardWidgets[option.key]}
                        onChange={(_, checked) => setDashboardWidget(option.key, checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography fontWeight={850}>{option.title}</Typography>
                        <Typography variant="body2" color="text.secondary">{option.description}</Typography>
                      </Box>
                    }
                  />
                </Box>
              ))}
            </Stack>
          </SectionCard>

          <SectionCard
            title="Guided setup"
            subtitle="Replay the walkthrough whenever you need a refresher or want to reconfigure the dashboard."
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
              <Avatar variant="rounded" sx={{ width: 54, height: 54, bgcolor: "secondary.main", borderRadius: 3 }}>
                <DashboardCustomizeRoundedIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={900}>System walkthrough</Typography>
                <Typography variant="body2" color="text.secondary">
                  Review the recommended setup order, currency, appearance, and widgets.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<PlayCircleOutlineRoundedIcon />}
                onClick={() => setOnboardingCompleted(false)}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                Start walkthrough
              </Button>
            </Stack>
          </SectionCard>

          <SectionCard
            title="Install on your device"
            subtitle="Use ExpenseTracker like a regular mobile app with its own icon and standalone window."
          >
            <Stack spacing={2.5}>
              <Box
                sx={{
                  p: { xs: 2, sm: 2.5 },
                  borderRadius: 3,
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
                  bgcolor: alpha(theme.palette.primary.main, 0.055)
                }}
              >
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
                  <Avatar
                    variant="rounded"
                    sx={{ width: 58, height: 58, bgcolor: "primary.main", color: "primary.contrastText", borderRadius: 3 }}
                  >
                    {isInstalled ? <CheckCircleRoundedIcon /> : <SmartphoneRoundedIcon />}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography fontWeight={900}>{isInstalled ? "Installed app" : "ExpenseTracker mobile app"}</Typography>
                      <Chip
                        size="small"
                        color={isInstalled ? "success" : canInstall ? "primary" : "default"}
                        label={isInstalled ? "Installed" : canInstall ? "Ready to install" : "Browser install"}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                      {isInstalled
                        ? "You are currently using the installed app experience."
                        : "Installation keeps the same APIs and data while adding a home-screen icon and standalone display."}
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    startIcon={isIos ? <IosShareRoundedIcon /> : <InstallMobileRoundedIcon />}
                    onClick={handleInstall}
                    disabled={isInstalled || isInstalling || !isSupported}
                    sx={{ width: { xs: "100%", sm: "auto" }, flexShrink: 0 }}
                  >
                    {isInstalled ? "Installed" : isInstalling ? "Opening install" : "Install app"}
                  </Button>
                </Stack>
              </Box>

              {installNotice && <Alert severity={installNotice.severity}>{installNotice.message}</Alert>}

              <Typography variant="body2" color="text.secondary">
                The deployed site must use HTTPS. Android supports native installation through Chrome or Edge. iPhone and iPad installation uses Safari’s Share menu.
              </Typography>
            </Stack>
          </SectionCard>

          <SectionCard
            title="Reset preferences"
            subtitle="Restore the default interface for this account without deleting transactions, accounts, budgets, or goals."
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ sm: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Typography fontWeight={900}>Start fresh with the interface</Typography>
                <Typography variant="body2" color="text.secondary">
                  This removes your profile photo, display name, currency choice, dashboard layout, and walkthrough preference from this browser.
                </Typography>
              </Box>
              <Button
                color="error"
                variant="outlined"
                startIcon={<DeleteSweepRoundedIcon />}
                onClick={() => setResetOpen(true)}
                sx={{ width: { xs: "100%", sm: "auto" } }}
              >
                Reset preferences
              </Button>
            </Stack>
          </SectionCard>
        </Stack>
      </Box>

      <Dialog open={showIosGuide} onClose={() => setShowIosGuide(false)} fullWidth maxWidth="xs">
        <DialogTitle>Install on iPhone or iPad</DialogTitle>
        <DialogContent>
          <Stack spacing={2}>
            <Alert severity="info">Apple does not allow websites to trigger installation automatically.</Alert>
            <Stack spacing={1.25}>
              <Typography variant="body2"><strong>1.</strong> Open this website in Safari.</Typography>
              <Typography variant="body2"><strong>2.</strong> Tap the Share button <IosShareRoundedIcon sx={{ fontSize: 17, verticalAlign: "middle" }} />.</Typography>
              <Typography variant="body2"><strong>3.</strong> Choose <strong>Add to Home Screen</strong>.</Typography>
              <Typography variant="body2"><strong>4.</strong> Tap <strong>Add</strong> to finish.</Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowIosGuide(false)} variant="contained">Got it</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={resetOpen}
        title="Reset account preferences?"
        description="Only interface preferences stored for this user on this browser will be removed. Your financial records will stay intact."
        confirmLabel="Reset preferences"
        onCancel={() => setResetOpen(false)}
        onConfirm={handleReset}
      />
    </>
  );
}
