import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

type SetupJourneyProps = {
  accountCount: number;
  categoryCount: number;
  transactionCount?: number;
  compact?: boolean;
};

export function SetupJourney({
  accountCount,
  categoryCount,
  transactionCount = 0,
  compact = false
}: SetupJourneyProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const hasAccounts = accountCount > 0;
  const hasCategories = categoryCount > 0;
  const hasTransactions = transactionCount > 0;
  const setupComplete = hasAccounts && hasCategories;

  const steps = [
    {
      title: "Create an account",
      description: "Add your cash, bank, card, or e-wallet account so every transaction has a source.",
      path: hasAccounts ? "/accounts" : "/accounts?new=1",
      action: hasAccounts ? "View accounts" : "Create account",
      completed: hasAccounts,
      icon: <AccountBalanceWalletRoundedIcon />
    },
    {
      title: "Create categories",
      description: "Organize income and expenses into meaningful groups before recording activity.",
      path: hasCategories ? "/categories" : "/categories?new=1",
      action: hasCategories ? "View categories" : "Create categories",
      completed: hasCategories,
      blocked: !hasAccounts,
      icon: <CategoryRoundedIcon />
    },
    {
      title: "Record your first transaction",
      description: "Once an account and category exist, you can safely add income or expenses.",
      path: hasTransactions ? "/expenses" : "/expenses?new=1",
      action: hasTransactions ? "View transactions" : "Add transaction",
      completed: hasTransactions,
      blocked: !setupComplete,
      icon: <ReceiptLongRoundedIcon />
    }
  ];

  const nextStep = steps.find((step) => !step.completed && !step.blocked) ?? steps[2];

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2,
        border: 1,
        borderColor: setupComplete ? alpha(theme.palette.success.main, 0.28) : "divider",
        background:
          theme.palette.mode === "light"
            ? "linear-gradient(135deg, rgba(47,107,95,0.06), rgba(255,255,255,0.96))"
            : "linear-gradient(135deg, rgba(73,154,135,0.14), rgba(24,24,27,0.96))"
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, "&:last-child": { pb: { xs: 2, sm: 2.5 } } }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            gap={1.5}
          >
            <Box>
              <Chip
                size="small"
                color={setupComplete ? "success" : "primary"}
                label={setupComplete ? "Setup ready" : "Getting started"}
                sx={{ mb: 1, fontWeight: 850 }}
              />
              <Typography variant={compact ? "h6" : "h5"} fontWeight={930}>
                {setupComplete
                  ? "Your workspace is ready for transactions"
                  : "Set up your tracker in the right order"}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Accounts first, categories second, transactions third. This keeps balances and reports accurate.
              </Typography>
            </Box>
            <Button
              variant="contained"
              endIcon={<ArrowForwardRoundedIcon />}
              onClick={() => navigate(nextStep.path)}
            >
              {nextStep.action}
            </Button>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" },
              gap: 1.25
            }}
          >
            {steps.map((step, index) => (
              <Box
                key={step.title}
                sx={{
                  p: compact ? 1.5 : 1.75,
                  borderRadius: 2.5,
                  border: 1,
                  borderColor: step.completed
                    ? alpha(theme.palette.success.main, 0.28)
                    : step.blocked
                      ? alpha(theme.palette.text.disabled, 0.18)
                      : alpha(theme.palette.primary.main, 0.25),
                  bgcolor: step.completed
                    ? alpha(theme.palette.success.main, 0.06)
                    : step.blocked
                      ? alpha(theme.palette.action.disabled, 0.035)
                      : alpha(theme.palette.primary.main, 0.05),
                  opacity: step.blocked ? 0.68 : 1
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: 2,
                      color: step.completed ? "success.main" : "primary.main",
                      bgcolor: step.completed
                        ? alpha(theme.palette.success.main, 0.1)
                        : alpha(theme.palette.primary.main, 0.09)
                    }}
                  >
                    {step.icon}
                  </Box>
                  <Box minWidth={0}>
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      {step.completed ? (
                        <CheckCircleRoundedIcon color="success" sx={{ fontSize: 18 }} />
                      ) : (
                        <RadioButtonUncheckedRoundedIcon color="disabled" sx={{ fontSize: 18 }} />
                      )}
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>
                        STEP {index + 1}
                      </Typography>
                    </Stack>
                    <Typography fontWeight={880} sx={{ mt: 0.35 }}>
                      {step.title}
                    </Typography>
                    {!compact && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4, lineHeight: 1.55 }}>
                        {step.description}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </Box>
            ))}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
