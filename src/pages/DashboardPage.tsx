import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import FlagRoundedIcon from "@mui/icons-material/FlagRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { alpha, useTheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis
} from "recharts";
import { ContextualDialog } from "../components/ContextualDialog";
import { ChibiFinanceAssistant } from "../components/ChibiFinanceAssistant";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { SetupJourney } from "../components/SetupJourney";
import { useAuth } from "../hooks/useAuth";
import { usePreferences } from "../hooks/usePreferences";
import {
  defaultDashboardWidgets,
  type DashboardWidgetKey
} from "../contexts/PreferencesContext";
import { budgetService } from "../services/budgetService";
import { accountService } from "../services/accountService";
import { categoryService } from "../services/categoryService";
import { dashboardService } from "../services/dashboardService";
import { financialGoalService } from "../services/financialGoalService";
import { recurringTransactionService } from "../services/recurringTransactionService";
import { reportService } from "../services/reportService";
import { transactionService } from "../services/transactionService";
import { TransactionType } from "../types/transaction";
import { chartColors, currentYear } from "../utils/constants";
import { formatCurrency, formatDate, formatPercent } from "../utils/formatters";

const dashboardWidgetOptions: Array<{
  key: DashboardWidgetKey;
  label: string;
  description: string;
}> = [
  { key: "balanceOverview", label: "Balance overview", description: "Main balance and savings summary." },
  { key: "quickActions", label: "Quick actions", description: "Shortcuts for common tasks." },
  { key: "metrics", label: "Income and expense metrics", description: "Three compact headline metrics." },
  { key: "budgetPulse", label: "Budget pulse", description: "Current monthly budget utilization." },
  { key: "upcomingPayments", label: "Upcoming payments", description: "Safe-to-spend estimate from recurring expenses." },
  { key: "goalProgress", label: "Goal progress", description: "Savings goal momentum." },
  { key: "cashFlow", label: "Cash flow chart", description: "Monthly income and expense trend." },
  { key: "categoryBreakdown", label: "Category breakdown", description: "Spending distribution by category." },
  { key: "recentActivity", label: "Recent activity", description: "Latest transactions." },
  { key: "smartSnapshot", label: "Smart snapshot", description: "Additional financial observations." }
];

function getGreeting() {
  const hour = dayjs().hour();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
}

export function DashboardPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { user } = useAuth();
  const {
    displayName,
    showFinanceAssistant,
    setShowFinanceAssistant,
    dashboardWidgets,
    setDashboardWidget,
    setDashboardWidgets
  } = usePreferences();
  const [hiddenCategories, setHiddenCategories] = useState<Set<string>>(() => new Set());
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: dashboardService.getSummary
  });
  const breakdownQuery = useQuery({
    queryKey: ["dashboard", "category-breakdown"],
    queryFn: dashboardService.getCategoryBreakdown
  });
  const monthlyQuery = useQuery({
    queryKey: ["reports", "monthly", currentYear],
    queryFn: () => reportService.getMonthlyReport(currentYear)
  });
  const transactionsQuery = useQuery({
    queryKey: ["transactions", "recent", 6],
    queryFn: () => transactionService.getPaged({
      page: 1,
      pageSize: 6,
      sortBy: "date",
      sortDirection: "desc"
    })
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });
  const budgetSummaryQuery = useQuery({
    queryKey: ["budgets", "summary", currentYear, dayjs().month() + 1],
    queryFn: () => budgetService.getSummary(currentYear, dayjs().month() + 1),
    enabled: dashboardWidgets.budgetPulse,
    retry: false
  });
  const upcomingPaymentsQuery = useQuery({
    queryKey: ["recurring-transactions", "upcoming", 30],
    queryFn: () => recurringTransactionService.getUpcoming(30),
    enabled: dashboardWidgets.upcomingPayments,
    retry: false
  });
  const goalSummaryQuery = useQuery({
    queryKey: ["financial-goals", "summary"],
    queryFn: financialGoalService.getSummary,
    enabled: dashboardWidgets.goalProgress,
    retry: false
  });

  const isLoading =
    summaryQuery.isLoading ||
    breakdownQuery.isLoading ||
    monthlyQuery.isLoading ||
    transactionsQuery.isLoading ||
    accountsQuery.isLoading ||
    categoriesQuery.isLoading;
  const error =
    summaryQuery.error ||
    breakdownQuery.error ||
    monthlyQuery.error ||
    transactionsQuery.error ||
    accountsQuery.error ||
    categoriesQuery.error;

  const recentTransactions = useMemo(
    () => transactionsQuery.data?.items ?? [],
    [transactionsQuery.data]
  );

  const refresh = () => {
    void summaryQuery.refetch();
    void breakdownQuery.refetch();
    void monthlyQuery.refetch();
    void transactionsQuery.refetch();
    void accountsQuery.refetch();
    void categoriesQuery.refetch();
    if (dashboardWidgets.budgetPulse) void budgetSummaryQuery.refetch();
    if (dashboardWidgets.upcomingPayments) void upcomingPaymentsQuery.refetch();
    if (dashboardWidgets.goalProgress) void goalSummaryQuery.refetch();
  };

  const toggleCategoryVisibility = (category: string) => {
    setHiddenCategories((current) => {
      const next = new Set(current);

      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }

      return next;
    });
  };

  if (isLoading) {
    return <LoadingState label="Loading your financial overview" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  const summary = summaryQuery.data;
  const monthlyData = monthlyQuery.data ?? [];
  const currentMonth = monthlyData.find((item) => item.month === dayjs().month() + 1);
  const breakdown = (breakdownQuery.data ?? []).map((item, index) => ({
    ...item,
    fill: chartColors[index % chartColors.length]
  }));
  const visibleBreakdown = breakdown.filter((item) => !hiddenCategories.has(item.category));
  const visibleExpenseTotal = visibleBreakdown.reduce((sum, item) => sum + item.amount, 0);
  const totalTracked = (summary?.totalIncome ?? 0) + (summary?.totalExpense ?? 0);
  const averageTransaction =
    (summary?.transactionCount ?? 0) > 0
      ? totalTracked / (summary?.transactionCount ?? 1)
      : 0;
  const savingsRate =
    (summary?.totalIncome ?? 0) > 0
      ? ((summary?.balance ?? 0) / (summary?.totalIncome ?? 1)) * 100
      : 0;
  const spendingRate =
    (summary?.totalIncome ?? 0) > 0
      ? ((summary?.totalExpense ?? 0) / (summary?.totalIncome ?? 1)) * 100
      : 0;
  const topCategory = breakdown[0];
  const budgetSummary = budgetSummaryQuery.data ?? [];
  const totalBudget = budgetSummary.reduce((sum, item) => sum + item.budget, 0);
  const totalBudgetActual = budgetSummary.reduce((sum, item) => sum + item.actual, 0);
  const budgetUsage = totalBudget > 0 ? (totalBudgetActual / totalBudget) * 100 : 0;
  const overBudgetCount = budgetSummary.filter((item) => item.isOverBudget).length;
  const upcomingExpenses = (upcomingPaymentsQuery.data ?? [])
    .filter((item) => item.type === TransactionType.Expense)
    .sort((a, b) => dayjs(a.nextRunDate).valueOf() - dayjs(b.nextRunDate).valueOf());
  const upcomingExpenseTotal = upcomingExpenses.reduce((sum, item) => sum + item.amount, 0);
  const safeToSpend = (summary?.balance ?? 0) - upcomingExpenseTotal;
  const nextPayment = upcomingExpenses[0];
  const goalSummary = goalSummaryQuery.data;
  const activeAccountCount = (accountsQuery.data ?? []).filter((account) => account.isActive).length;
  const categoryCount = categoriesQuery.data?.length ?? 0;
  const transactionCount = summary?.transactionCount ?? 0;
  const hasAccounts = activeAccountCount > 0;
  const hasCategories = categoryCount > 0;
  const canCreateTransaction = hasAccounts && hasCategories;
  const primaryAction = !hasAccounts
    ? { label: "Create account", path: "/accounts?new=1" }
    : !hasCategories
      ? { label: "Create categories", path: "/categories?new=1" }
      : { label: "Add transaction", path: "/expenses?new=1" };
  const assistantName =
    displayName?.trim().split(/\s+/)[0] ||
    user?.email?.split("@")[0]?.replace(/[._-]+/g, " ") ||
    "there";

  return (
    <>
      <PageHeader
        title={`${getGreeting()}, ${assistantName} 👋`}
        eyebrow={`${dayjs().format("dddd, MMMM D")} · Here is your money overview`}
        action={
          <Stack
            direction="row"
            spacing={1}
            sx={{ width: { xs: "100%", sm: "auto" }, "& .MuiButton-root": { flex: { xs: 1, sm: "initial" } } }}
          >
            <Button
              variant="outlined"
              startIcon={<TuneRoundedIcon />}
              onClick={() => setCustomizeOpen(true)}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              Customize
            </Button>
            <Tooltip title="Customize dashboard">
              <IconButton
                onClick={() => setCustomizeOpen(true)}
                sx={{ display: { xs: "inline-flex", sm: "none" }, border: 1, borderColor: "divider" }}
              >
                <TuneRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Refresh dashboard">
              <IconButton onClick={refresh} sx={{ border: 1, borderColor: "divider" }}>
                <RefreshRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => navigate(primaryAction.path)}
            >
              {primaryAction.label}
            </Button>
          </Stack>
        }
      />

      {(!canCreateTransaction || transactionCount === 0) && (
        <SetupJourney
          accountCount={activeAccountCount}
          categoryCount={categoryCount}
          transactionCount={transactionCount}
        />
      )}

      {showFinanceAssistant && (
        <ChibiFinanceAssistant
          name={assistantName}
          balance={summary?.balance ?? 0}
          income={summary?.totalIncome ?? 0}
          expenses={summary?.totalExpense ?? 0}
          transactionCount={summary?.transactionCount ?? 0}
          savingsRate={savingsRate}
          topCategory={topCategory}
          onAddTransaction={() => navigate(canCreateTransaction ? "/expenses?new=1" : primaryAction.path)}
          onOpenReports={() => navigate("/reports")}
        />
      )}

      {(dashboardWidgets.balanceOverview || dashboardWidgets.quickActions) && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg:
                dashboardWidgets.balanceOverview && dashboardWidgets.quickActions
                  ? "minmax(0, 1.45fr) minmax(320px, 0.55fr)"
                  : "1fr"
            },
            gap: 2
          }}
        >
        {dashboardWidgets.balanceOverview && (
          <Card
          elevation={0}
          sx={{
            color: "common.white",
            border: 0,
            overflow: "hidden",
            position: "relative",
            minHeight: { xs: 260, sm: 285 },
            background: "linear-gradient(135deg, #173B34 0%, #2F6B5F 68%, #4A8376 100%)"
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: 330,
              height: 330,
              borderRadius: "50%",
              bgcolor: "rgba(255,255,255,0.06)",
              right: -120,
              top: -160
            }}
          />
          <Box
            sx={{
              position: "absolute",
              width: 210,
              height: 210,
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.1)",
              left: -80,
              bottom: -120
            }}
          />
          <CardContent
            sx={{
              p: { xs: 2.5, sm: 3.5 },
              position: "relative",
              zIndex: 1,
              height: "100%",
              "&:last-child": { pb: { xs: 2.5, sm: 3.5 } }
            }}
          >
            <Stack justifyContent="space-between" sx={{ minHeight: { xs: 210, sm: 220 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
                <Box>
                  <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.68)", fontWeight: 750 }}>
                    Available balance
                  </Typography>
                  <Typography
                    variant="h2"
                    sx={{
                      mt: 0.75,
                      fontSize: { xs: "2.25rem", sm: "3.25rem" },
                      fontWeight: 850,
                      letterSpacing: "-0.055em"
                    }}
                  >
                    {formatCurrency(summary?.balance ?? 0)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: 2.5,
                    bgcolor: "rgba(255,255,255,0.11)"
                  }}
                >
                  <AccountBalanceWalletRoundedIcon />
                </Box>
              </Stack>

              <Stack spacing={1.25}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.72)", fontWeight: 700 }}>
                    Savings rate
                  </Typography>
                  <Typography variant="body2" fontWeight={850}>
                    {formatPercent(savingsRate)}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.max(0, Math.min(100, savingsRate))}
                  sx={{
                    bgcolor: "rgba(255,255,255,0.14)",
                    "& .MuiLinearProgress-bar": { bgcolor: "#F1C18D" }
                  }}
                />
                <Stack direction={{ xs: "column", sm: "row" }} gap={{ xs: 0.5, sm: 2.5 }}>
                  <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)" }}>
                    Income {formatCurrency(summary?.totalIncome ?? 0)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.7)" }}>
                    Expenses {formatCurrency(summary?.totalExpense ?? 0)}
                  </Typography>
                </Stack>
              </Stack>
            </Stack>
          </CardContent>
          </Card>
        )}

        {dashboardWidgets.quickActions && (
          <Card elevation={0}>
          <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
            <Stack spacing={2.25}>
              <Stack direction="row" spacing={1} alignItems="center">
                <AutoAwesomeRoundedIcon color="secondary" fontSize="small" />
                <Typography variant="h6">Quick actions</Typography>
              </Stack>
              <Stack spacing={1}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ReceiptLongRoundedIcon />}
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => navigate("/expenses?new=1")}
                  sx={{ justifyContent: "space-between" }}
                >
                  Record activity
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<SwapHorizRoundedIcon />}
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => navigate("/transfers?new=1")}
                  sx={{ justifyContent: "space-between" }}
                >
                  Transfer money
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<AssessmentRoundedIcon />}
                  endIcon={<ArrowForwardRoundedIcon />}
                  onClick={() => navigate("/reports")}
                  sx={{ justifyContent: "space-between" }}
                >
                  View reports
                </Button>
              </Stack>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  bgcolor: alpha(theme.palette.primary.main, 0.07)
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  This month
                </Typography>
                <Typography variant="body1" fontWeight={850} sx={{ mt: 0.25 }}>
                  {currentMonth?.transactionCount ?? 0} tracked transactions
                </Typography>
              </Box>
            </Stack>
          </CardContent>
          </Card>
        )}
        </Box>
      )}

      {dashboardWidgets.metrics && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
            gap: 2,
            mt: 2
          }}
        >
        <MetricCard
          title="Total income"
          value={formatCurrency(summary?.totalIncome ?? 0)}
          helper="Money received across transactions"
          tone="success"
          icon={<TrendingUpRoundedIcon fontSize="small" />}
        />
        <MetricCard
          title="Total expenses"
          value={formatCurrency(summary?.totalExpense ?? 0)}
          helper={`${formatPercent(spendingRate)} of recorded income`}
          tone="error"
          icon={<TrendingDownRoundedIcon fontSize="small" />}
        />
        <MetricCard
          title="Average transaction"
          value={formatCurrency(averageTransaction)}
          helper={`${summary?.transactionCount ?? 0} total records`}
          tone="neutral"
          icon={<ReceiptLongRoundedIcon fontSize="small" />}
        />
        </Box>
      )}

      {(dashboardWidgets.budgetPulse || dashboardWidgets.upcomingPayments || dashboardWidgets.goalProgress) && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(3, minmax(0, 1fr))"
            },
            gap: 2,
            mt: 2
          }}
        >
          {dashboardWidgets.budgetPulse && (
            <Card elevation={0}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>BUDGET PULSE</Typography>
                      <Typography variant="h6" fontWeight={900} sx={{ mt: 0.35 }}>
                        {budgetSummaryQuery.isError ? "Unavailable" : budgetSummaryQuery.isPending ? "Loading…" : totalBudget > 0 ? formatPercent(budgetUsage) : "Not set"}
                      </Typography>
                    </Box>
                    <Box sx={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 2.25, color: "primary.main", bgcolor: alpha(theme.palette.primary.main, 0.09) }}>
                      <SpeedRoundedIcon />
                    </Box>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.max(0, Math.min(100, budgetUsage))}
                    color={budgetUsage > 100 ? "error" : budgetUsage >= 80 ? "warning" : "primary"}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {budgetSummaryQuery.isError
                      ? "Budget data could not be loaded right now. Open Budgets to try again."
                      : totalBudget > 0
                        ? `${formatCurrency(Math.max(totalBudget - totalBudgetActual, 0))} left across ${budgetSummary.length} budget${budgetSummary.length === 1 ? "" : "s"}${overBudgetCount ? ` · ${overBudgetCount} over limit` : ""}.`
                        : "Create a monthly budget to see spending pace and remaining allowance here."}
                  </Typography>
                  <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/budgets")} sx={{ alignSelf: "flex-start" }}>
                    Manage budgets
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          )}

          {dashboardWidgets.upcomingPayments && (
            <Card elevation={0}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>SAFE TO SPEND</Typography>
                      <Typography variant="h6" fontWeight={900} color={safeToSpend < 0 ? "error.main" : "text.primary"} sx={{ mt: 0.35 }}>
                        {upcomingPaymentsQuery.isError ? "Unavailable" : upcomingPaymentsQuery.isPending ? "Loading…" : formatCurrency(safeToSpend)}
                      </Typography>
                    </Box>
                    <Box sx={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 2.25, color: "secondary.main", bgcolor: alpha(theme.palette.secondary.main, 0.1) }}>
                      <CalendarMonthRoundedIcon />
                    </Box>
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {upcomingPaymentsQuery.isError
                      ? "Upcoming recurring payments could not be loaded right now."
                      : upcomingExpenses.length > 0
                        ? `After reserving ${formatCurrency(upcomingExpenseTotal)} for ${upcomingExpenses.length} upcoming payment${upcomingExpenses.length === 1 ? "" : "s"}.`
                        : "No recurring expenses are due in the next 30 days. Your calendar is behaving—for now."}
                  </Typography>
                  {nextPayment && (
                    <Chip
                      variant="outlined"
                      label={`Next: ${nextPayment.category} · ${formatDate(nextPayment.nextRunDate)}`}
                      sx={{ alignSelf: "flex-start", maxWidth: "100%" }}
                    />
                  )}
                  <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/recurring-transactions")} sx={{ alignSelf: "flex-start" }}>
                    View recurring
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          )}

          {dashboardWidgets.goalProgress && (
            <Card elevation={0}>
              <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={850}>GOAL MOMENTUM</Typography>
                      <Typography variant="h6" fontWeight={900} sx={{ mt: 0.35 }}>
                        {goalSummaryQuery.isError ? "Unavailable" : goalSummaryQuery.isPending ? "Loading…" : goalSummary?.activeGoals ? formatPercent(goalSummary.overallPercentageCompleted) : "No active goals"}
                      </Typography>
                    </Box>
                    <Box sx={{ width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 2.25, color: "success.main", bgcolor: alpha(theme.palette.success.main, 0.09) }}>
                      <FlagRoundedIcon />
                    </Box>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.max(0, Math.min(100, goalSummary?.overallPercentageCompleted ?? 0))}
                    color="success"
                  />
                  <Typography variant="body2" color="text.secondary">
                    {goalSummaryQuery.isError
                      ? "Goal progress could not be loaded right now. Open Goals to try again."
                      : goalSummary?.activeGoals
                        ? `${formatCurrency(goalSummary.totalSavedAmount)} saved toward ${formatCurrency(goalSummary.totalTargetAmount)} across ${goalSummary.activeGoals} active goal${goalSummary.activeGoals === 1 ? "" : "s"}.`
                        : "Give your savings a job by creating a target, amount, and date."}
                  </Typography>
                  <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/financial-goals")} sx={{ alignSelf: "flex-start" }}>
                    View goals
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          )}
        </Box>
      )}

      {(dashboardWidgets.cashFlow || dashboardWidgets.categoryBreakdown) && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              xl:
                dashboardWidgets.cashFlow && dashboardWidgets.categoryBreakdown
                  ? "minmax(0, 1.35fr) minmax(360px, 0.65fr)"
                  : "1fr"
            },
            gap: 2,
            mt: 2
          }}
        >
        {dashboardWidgets.cashFlow && (
          <SectionCard
          title={`${currentYear} cash flow`}
          action={
            <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/reports")}>
              Full report
            </Button>
          }
        >
          {monthlyData.length === 0 ? (
            <EmptyState title="No monthly report data yet" />
          ) : (
            <Box sx={{ height: { xs: 255, sm: 340 }, minWidth: 0, width: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyData}
                  margin={{ top: 10, right: isMobile ? 0 : 8, left: isMobile ? 0 : -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.success.main} stopOpacity={0.26} />
                      <stop offset="95%" stopColor={theme.palette.success.main} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.error.main} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={theme.palette.error.main} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 6" vertical={false} stroke={theme.palette.divider} />
                  <XAxis
                    dataKey="monthName"
                    interval={isMobile ? 2 : 0}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: theme.palette.text.secondary, fontSize: isMobile ? 10 : 12 }}
                  />
                  <YAxis
                    hide={isMobile}
                    tickFormatter={(value) => `${Number(value) / 1000}k`}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                    width={62}
                  />
                  <ChartTooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      borderRadius: 14,
                      border: `1px solid ${theme.palette.divider}`,
                      background: theme.palette.background.paper,
                      boxShadow: "0 12px 30px rgba(22,37,31,0.12)"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalIncome"
                    name="Income"
                    stroke={theme.palette.success.main}
                    fill="url(#incomeGradient)"
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalExpense"
                    name="Expense"
                    stroke={theme.palette.error.main}
                    fill="url(#expenseGradient)"
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          )}
          </SectionCard>
        )}

        {dashboardWidgets.categoryBreakdown && (
          <SectionCard title="Spending by category">
          {breakdown.length === 0 ? (
            <EmptyState title="No category spending yet" />
          ) : (
            <Stack spacing={1}>
              <Typography variant="caption" color="text.secondary">
                Select a category below to hide or show it in the chart.
              </Typography>
              <Box sx={{ height: 230, position: "relative" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={visibleBreakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={66}
                      outerRadius={94}
                      paddingAngle={4}
                      cornerRadius={7}
                    >
                      {visibleBreakdown.map((entry) => (
                        <Cell key={entry.category} fill={entry.fill} stroke="transparent" />
                      ))}
                    </Pie>
                    <ChartTooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
                <Stack
                  alignItems="center"
                  sx={{ position: "absolute", inset: 0, justifyContent: "center", pointerEvents: "none" }}
                >
                  <Typography variant="caption" color="text.secondary">
                    Visible expenses
                  </Typography>
                  <Typography variant="h6" fontWeight={850}>
                    {formatCurrency(visibleExpenseTotal)}
                  </Typography>
                </Stack>
              </Box>
              <Stack spacing={0.5} sx={{ maxHeight: 220, overflowY: "auto", pr: 0.5 }}>
                {breakdown.map((item) => {
                  const isHidden = hiddenCategories.has(item.category);

                  return (
                    <Tooltip
                      key={item.category}
                      title={isHidden ? "Show in chart" : "Hide from chart"}
                      placement="left"
                    >
                      <ButtonBase
                        aria-label={`${isHidden ? "Show" : "Hide"} ${item.category} in spending chart`}
                        aria-pressed={!isHidden}
                        onClick={() => toggleCategoryVisibility(item.category)}
                        sx={{
                          width: "100%",
                          justifyContent: "space-between",
                          gap: 2,
                          px: 0.75,
                          py: 0.6,
                          borderRadius: 1.5,
                          opacity: isHidden ? 0.42 : 1,
                          transition: "opacity 160ms ease, background-color 160ms ease",
                          "&:hover": { bgcolor: "action.hover" }
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                          <Box
                            sx={{
                              width: 9,
                              height: 9,
                              borderRadius: "50%",
                              bgcolor: item.fill,
                              flexShrink: 0
                            }}
                          />
                          <Typography
                            variant="body2"
                            fontWeight={720}
                            noWrap
                            sx={{ textDecoration: isHidden ? "line-through" : "none" }}
                          >
                            {item.category}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" fontWeight={850}>
                          {formatCurrency(item.amount)}
                        </Typography>
                      </ButtonBase>
                    </Tooltip>
                  );
                })}
              </Stack>
            </Stack>
          )}
          </SectionCard>
        )}
        </Box>
      )}

      {(dashboardWidgets.recentActivity || dashboardWidgets.smartSnapshot) && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              xl:
                dashboardWidgets.recentActivity && dashboardWidgets.smartSnapshot
                  ? "minmax(0, 1.1fr) minmax(340px, 0.9fr)"
                  : "1fr"
            },
          gap: 2,
          mt: 2
        }}
      >
        {dashboardWidgets.recentActivity && (
          <SectionCard
            title="Recent activity"
          action={
            <Button size="small" endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate("/expenses")}>
              View all
            </Button>
          }
        >
          {recentTransactions.length === 0 ? (
            <EmptyState title="No transactions yet" />
          ) : (
            <Stack divider={<Divider flexItem />}>
              {recentTransactions.map((transaction) => {
                const isIncome = transaction.type === TransactionType.Income;

                return (
                  <Stack
                    key={transaction.id}
                    direction={{ xs: "column", sm: "row" }}
                    alignItems={{ xs: "stretch", sm: "center" }}
                    justifyContent="space-between"
                    gap={2}
                    sx={{ py: 1.35 }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center" minWidth={0}>
                      <Box
                        sx={{
                          width: 42,
                          height: 42,
                          display: "grid",
                          placeItems: "center",
                          borderRadius: 2.25,
                          flexShrink: 0,
                          color: isIncome ? "success.main" : "error.main",
                          bgcolor: alpha(
                            isIncome ? theme.palette.success.main : theme.palette.error.main,
                            0.09
                          )
                        }}
                      >
                        {isIncome ? <TrendingUpRoundedIcon /> : <TrendingDownRoundedIcon />}
                      </Box>
                      <Box minWidth={0}>
                        <Typography fontWeight={820} noWrap>
                          {transaction.category}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                          {transaction.account || "No account"} · {formatDate(transaction.date)}
                        </Typography>
                      </Box>
                    </Stack>
                    <Stack alignItems={{ xs: "flex-start", sm: "flex-end" }} flexShrink={0} sx={{ pl: { xs: 7.25, sm: 0 } }}>
                      <Typography fontWeight={850} color={isIncome ? "success.main" : "text.primary"}>
                        {isIncome ? "+" : "-"}
                        {formatCurrency(transaction.amount)}
                      </Typography>
                      <Chip
                        size="small"
                        label={isIncome ? "Income" : "Expense"}
                        color={isIncome ? "success" : "error"}
                        variant="outlined"
                        sx={{ mt: 0.5 }}
                      />
                    </Stack>
                  </Stack>
                );
              })}
            </Stack>
          )}
          </SectionCard>
        )}

        {dashboardWidgets.smartSnapshot && (
          <SectionCard title="Smart snapshot">
          <Stack spacing={2.25}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.success.main, 0.075),
                border: `1px solid ${alpha(theme.palette.success.main, 0.14)}`
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <SavingsRoundedIcon color="success" />
                <Box>
                  <Typography fontWeight={850}>Savings health</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    {savingsRate >= 20
                      ? `You are retaining ${formatPercent(savingsRate)} of recorded income.`
                      : "Your recorded expenses are close to your income. Review flexible categories for opportunities."}
                  </Typography>
                </Box>
              </Stack>
            </Box>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.secondary.main, 0.075),
                border: `1px solid ${alpha(theme.palette.secondary.main, 0.14)}`
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <AssessmentRoundedIcon color="secondary" />
                <Box>
                  <Typography fontWeight={850}>Top spending area</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    {topCategory
                      ? `${topCategory.category} currently leads at ${formatCurrency(topCategory.amount)}.`
                      : "Add expense transactions to unlock category insights."}
                  </Typography>
                </Box>
              </Stack>
            </Box>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: alpha(theme.palette.primary.main, 0.07),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.13)}`
              }}
            >
              <Stack direction="row" spacing={1.25} alignItems="flex-start">
                <ReceiptLongRoundedIcon color="primary" />
                <Box>
                  <Typography fontWeight={850}>Tracking consistency</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                    {summary?.transactionCount
                      ? `${summary.transactionCount} transactions are included in your current overview.`
                      : "Start recording transactions to build a useful financial history."}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Stack>
          </SectionCard>
        )}
        </Box>
      )}

      <ContextualDialog open={customizeOpen} onClose={() => setCustomizeOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Customize dashboard</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Keep only the information you use regularly. Changes are saved for your account on this browser.
          </Typography>
          <Stack spacing={0.75}>
            <FormControlLabel
              control={
                <Switch
                  checked={showFinanceAssistant}
                  onChange={(_, checked) => setShowFinanceAssistant(checked)}
                />
              }
              label={
                <Box>
                  <Typography variant="body2" fontWeight={850}>Finance assistant</Typography>
                  <Typography variant="caption" color="text.secondary">Friendly overview and shortcuts.</Typography>
                </Box>
              }
              sx={{ alignItems: "flex-start", m: 0, py: 0.75 }}
            />
            <Divider />
            {dashboardWidgetOptions.map((option) => (
              <FormControlLabel
                key={option.key}
                control={
                  <Switch
                    checked={dashboardWidgets[option.key]}
                    onChange={(_, checked) => setDashboardWidget(option.key, checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={850}>{option.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{option.description}</Typography>
                  </Box>
                }
                sx={{ alignItems: "flex-start", m: 0, py: 0.6 }}
              />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, flexWrap: "wrap" }}>
          <Button onClick={() => setDashboardWidgets(defaultDashboardWidgets)}>Focused preset</Button>
          <Button
            onClick={() =>
              setDashboardWidgets({
                balanceOverview: true,
                quickActions: true,
                metrics: true,
                budgetPulse: true,
                upcomingPayments: true,
                goalProgress: true,
                cashFlow: true,
                categoryBreakdown: true,
                recentActivity: true,
                smartSnapshot: true
              })
            }
          >
            Show all
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button variant="contained" onClick={() => setCustomizeOpen(false)}>Done</Button>
        </DialogActions>
      </ContextualDialog>
    </>
  );
}
