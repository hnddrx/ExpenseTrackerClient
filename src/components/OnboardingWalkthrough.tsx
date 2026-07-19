import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import RepeatRoundedIcon from "@mui/icons-material/RepeatRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { alpha, useTheme } from "@mui/material/styles";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { currencyOptions, type CurrencyCode } from "../contexts/PreferencesContext";
import { useColorMode } from "../hooks/useColorMode";
import { usePreferences } from "../hooks/usePreferences";

const steps = ["Welcome", "Personalize", "Core setup", "Dashboard"];

const setupItems = [
  {
    icon: <AccountBalanceWalletRoundedIcon />,
    title: "Create your accounts",
    description: "Add cash, bank, card, or e-wallet accounts so every balance has a reliable source."
  },
  {
    icon: <CategoryRoundedIcon />,
    title: "Organize your categories",
    description: "Group income and expenses with clear categories and recognizable icons."
  },
  {
    icon: <ReceiptLongRoundedIcon />,
    title: "Record your transactions",
    description: "Capture income and expenses with the correct account, category, date, and notes."
  },
  {
    icon: <FlagRoundedIcon />,
    title: "Build a monthly budget",
    description: "Set practical limits per category and compare them with recurring commitments before spending."
  },
  {
    icon: <RepeatRoundedIcon />,
    title: "Schedule recurring activity",
    description: "Automate predictable bills or income and review their effect on each category budget."
  },
  {
    icon: <SavingsRoundedIcon />,
    title: "Create savings goals",
    description: "Turn the money you keep into specific targets and monitor your progress from the dashboard."
  },
  {
    icon: <CalendarMonthRoundedIcon />,
    title: "Review the calendar and alerts",
    description: "Use the floating calendar and notification bell to spot upcoming payments and important updates."
  },
  {
    icon: <InsightsRoundedIcon />,
    title: "Use reports and audit history",
    description: "Review trends, verify business-module changes, and customize the dashboard to show only what matters."
  }
];

export function OnboardingWalkthrough() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { mode, setMode } = useColorMode();
  const {
    currency,
    setCurrency,
    displayName,
    setDisplayName,
    onboardingCompleted,
    setOnboardingCompleted,
    showFinanceAssistant,
    setShowFinanceAssistant,
    dashboardWidgets,
    setDashboardWidget
  } = usePreferences();
  const [activeStep, setActiveStep] = useState(0);
  const [nameDraft, setNameDraft] = useState(displayName ?? "");
  const [currencyDraft, setCurrencyDraft] = useState<CurrencyCode>(currency);

  useEffect(() => {
    if (!onboardingCompleted) {
      setActiveStep(0);
      setNameDraft(displayName ?? "");
      setCurrencyDraft(currency);
    }
  }, [currency, displayName, onboardingCompleted]);

  const finish = () => {
    setDisplayName(nameDraft);
    setCurrency(currencyDraft);
    setOnboardingCompleted(true);
    navigate("/accounts?new=1", { replace: true });
  };

  return (
    <Dialog
      open={!onboardingCompleted}
      fullScreen={isMobile}
      fullWidth
      maxWidth="md"
      aria-labelledby="onboarding-title"
      slotProps={{ paper: { sx: { overflow: "hidden", borderRadius: { sm: 4 } } } }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 3.5 },
          pt: { xs: 2.25, sm: 3 },
          pb: 2,
          background:
            theme.palette.mode === "light"
              ? "linear-gradient(135deg, #F5FBF8 0%, #FFF8EE 100%)"
              : "linear-gradient(135deg, #15251F 0%, #261F18 100%)"
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={2}>
          <Box>
            <Chip
              size="small"
              icon={<AutoAwesomeRoundedIcon />}
              label="Guided setup"
              sx={{ mb: 1, fontWeight: 850 }}
            />
            <Typography id="onboarding-title" variant="h5" fontWeight={950}>
              Let’s make your money workspace useful from day one
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" fontWeight={800}>
            {activeStep + 1}/{steps.length}
          </Typography>
        </Stack>
        <Stepper activeStep={activeStep} alternativeLabel={!isMobile} sx={{ mt: 2.5 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <DialogContent sx={{ px: { xs: 2, sm: 3.5 }, py: 3, minHeight: { sm: 420 } }}>
        {activeStep === 0 && (
          <Stack spacing={3}>
            <Box>
              <Typography variant="h4" fontWeight={950} letterSpacing="-0.04em">
                Welcome to ExpenseTracker 👋
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 720, lineHeight: 1.7 }}>
                This quick walkthrough sets up your personal preferences and shows the simplest way to build accurate reports, budgets, and savings insights.
              </Typography>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
                gap: 1.5
              }}
            >
              {[
                [<PaidRoundedIcon />, "Know where money goes", "Capture every income and expense in one clear timeline."],
                [<FlagRoundedIcon />, "Plan before spending", "Use budgets and goals to turn tracking into decisions."],
                [<AutoAwesomeRoundedIcon />, "See useful insights", "Your dashboard highlights trends, upcoming bills, and progress."]
              ].map(([icon, title, description]) => (
                <Box
                  key={String(title)}
                  sx={{
                    p: 2.25,
                    borderRadius: 3,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "background.paper"
                  }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 2.25,
                      color: "primary.main",
                      bgcolor: alpha(theme.palette.primary.main, 0.09),
                      mb: 1.5
                    }}
                  >
                    {icon}
                  </Box>
                  <Typography fontWeight={900}>{title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6, lineHeight: 1.6 }}>
                    {description}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Stack>
        )}

        {activeStep === 1 && (
          <Stack spacing={3}>
            <Box>
              <Typography variant="h5" fontWeight={950}>Make it yours</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                These settings are saved only for your account on this browser.
              </Typography>
            </Box>
            <TextField
              label="What should we call you?"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              helperText="Used in your dashboard greeting and account menu."
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="onboarding-currency-label">Display currency</InputLabel>
              <Select
                labelId="onboarding-currency-label"
                label="Display currency"
                value={currencyDraft}
                onChange={(event) => setCurrencyDraft(event.target.value as CurrencyCode)}
              >
                {currencyOptions.map((option) => (
                  <MenuItem key={option.code} value={option.code}>
                    {option.symbol} · {option.label} ({option.code})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box>
              <Typography variant="body2" fontWeight={850} sx={{ mb: 1 }}>
                Appearance
              </Typography>
              <ToggleButtonGroup
                exclusive
                value={mode}
                onChange={(_, value) => value && setMode(value)}
                fullWidth
              >
                <ToggleButton value="light"><LightModeRoundedIcon sx={{ mr: 1 }} /> Light</ToggleButton>
                <ToggleButton value="dark"><DarkModeRoundedIcon sx={{ mr: 1 }} /> Dark</ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Stack>
        )}

        {activeStep === 2 && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h5" fontWeight={950}>Your recommended setup workflow</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                Start with the essentials, then add planning and review tools when you are ready.
              </Typography>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: 1.25
              }}
            >
              {setupItems.map((item, index) => (
                <Stack
                  key={item.title}
                  direction="row"
                  spacing={1.75}
                  sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 2.25,
                      bgcolor: alpha(theme.palette.primary.main, 0.09),
                      color: "primary.main"
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {item.icon}
                      <Typography fontWeight={900}>{item.title}</Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.6 }}>
                      {item.description}
                    </Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          </Stack>
        )}

        {activeStep === 3 && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="h5" fontWeight={950}>Choose what you want on the dashboard</Typography>
              <Typography color="text.secondary" sx={{ mt: 0.75 }}>
                You can change these anytime in Settings.
              </Typography>
            </Box>
            <Stack spacing={0.5}>
              <FormControlLabel
                control={<Switch checked={showFinanceAssistant} onChange={(_, checked) => setShowFinanceAssistant(checked)} />}
                label="Finance buddy and smart insights"
              />
              <FormControlLabel
                control={<Switch checked={dashboardWidgets.budgetPulse} onChange={(_, checked) => setDashboardWidget("budgetPulse", checked)} />}
                label="Budget pulse"
              />
              <FormControlLabel
                control={<Switch checked={dashboardWidgets.upcomingPayments} onChange={(_, checked) => setDashboardWidget("upcomingPayments", checked)} />}
                label="Upcoming payments and safe-to-spend estimate"
              />
              <FormControlLabel
                control={<Switch checked={dashboardWidgets.goalProgress} onChange={(_, checked) => setDashboardWidget("goalProgress", checked)} />}
                label="Savings goal progress"
              />
              <FormControlLabel
                control={<Switch checked={dashboardWidgets.recentActivity} onChange={(_, checked) => setDashboardWidget("recentActivity", checked)} />}
                label="Recent activity"
              />
            </Stack>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.success.main, 0.08),
                border: `1px solid ${alpha(theme.palette.success.main, 0.18)}`
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <CheckCircleRoundedIcon color="success" />
                <Box>
                  <Typography fontWeight={900}>You’re ready</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    Start with an account and categories, record your first transaction, then add budgets, recurring schedules, goals, and reports at your own pace.
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: { xs: 2, sm: 3.5 }, pb: { xs: 2, sm: 3 }, pt: 1.5 }}>
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
          disabled={activeStep === 0}
        >
          Back
        </Button>
        <Box sx={{ flex: 1 }} />
        {activeStep < steps.length - 1 ? (
          <Button
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={() => setActiveStep((step) => step + 1)}
          >
            Continue
          </Button>
        ) : (
          <Button variant="contained" startIcon={<CheckCircleRoundedIcon />} onClick={finish}>
            Finish and create account
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
