import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import SwapHorizRoundedIcon from "@mui/icons-material/SwapHorizRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo } from "react";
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
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { dashboardService } from "../services/dashboardService";
import { reportService } from "../services/reportService";
import { transactionService } from "../services/transactionService";
import { TransactionType } from "../types/transaction";
import { chartColors, currentYear } from "../utils/constants";
import { formatCurrency, formatDate, formatPercent } from "../utils/formatters";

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
    queryKey: ["transactions"],
    queryFn: transactionService.getTransactions
  });

  const isLoading =
    summaryQuery.isLoading ||
    breakdownQuery.isLoading ||
    monthlyQuery.isLoading ||
    transactionsQuery.isLoading;
  const error =
    summaryQuery.error ||
    breakdownQuery.error ||
    monthlyQuery.error ||
    transactionsQuery.error;

  const recentTransactions = useMemo(
    () =>
      [...(transactionsQuery.data ?? [])]
        .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())
        .slice(0, 6),
    [transactionsQuery.data]
  );

  const refresh = () => {
    void summaryQuery.refetch();
    void breakdownQuery.refetch();
    void monthlyQuery.refetch();
    void transactionsQuery.refetch();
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

  return (
    <>
      <PageHeader
        title={`${getGreeting()} 👋`}
        eyebrow={`${dayjs().format("dddd, MMMM D")} · Here is your money overview`}
        action={
          <Stack direction="row" spacing={1}>
            <Tooltip title="Refresh dashboard">
              <IconButton onClick={refresh} sx={{ border: 1, borderColor: "divider" }}>
                <RefreshRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => navigate("/expenses?new=1")}
            >
              Add transaction
            </Button>
          </Stack>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.45fr) minmax(320px, 0.55fr)" },
          gap: 2
        }}
      >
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
      </Box>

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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.35fr) minmax(360px, 0.65fr)" },
          gap: 2,
          mt: 2
        }}
      >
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
            <Box sx={{ height: { xs: 280, sm: 340 }, minWidth: 620 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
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
                  <XAxis dataKey="monthName" tickLine={false} axisLine={false} tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} />
                  <YAxis
                    tickFormatter={(value) => `$${Number(value) / 1000}k`}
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

        <SectionCard title="Spending by category">
          {breakdown.length === 0 ? (
            <EmptyState title="No category spending yet" />
          ) : (
            <Stack spacing={1}>
              <Box sx={{ height: 230, position: "relative" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="amount"
                      nameKey="category"
                      innerRadius={66}
                      outerRadius={94}
                      paddingAngle={4}
                      cornerRadius={7}
                    >
                      {breakdown.map((entry) => (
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
                    Expenses
                  </Typography>
                  <Typography variant="h6" fontWeight={850}>
                    {formatCurrency(summary?.totalExpense ?? 0)}
                  </Typography>
                </Stack>
              </Box>
              <Stack spacing={1.25}>
                {breakdown.slice(0, 5).map((item) => (
                  <Stack key={item.category} direction="row" justifyContent="space-between" alignItems="center" gap={2}>
                    <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                      <Box sx={{ width: 9, height: 9, borderRadius: "50%", bgcolor: item.fill, flexShrink: 0 }} />
                      <Typography variant="body2" fontWeight={720} noWrap>
                        {item.category}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" fontWeight={850}>
                      {formatCurrency(item.amount)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          )}
        </SectionCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.1fr) minmax(340px, 0.9fr)" },
          gap: 2,
          mt: 2
        }}
      >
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
                    direction="row"
                    alignItems="center"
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
                    <Stack alignItems="flex-end" flexShrink={0}>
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
      </Box>
    </>
  );
}
