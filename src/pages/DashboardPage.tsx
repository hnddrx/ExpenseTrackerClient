import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import RefreshIcon from "@mui/icons-material/Refresh";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import dayjs from "dayjs";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { dashboardService } from "../services/dashboardService";
import { reportService } from "../services/reportService";
import { transactionService } from "../services/transactionService";
import { chartColors, currentYear } from "../utils/constants";
import { formatCurrency, formatDate } from "../utils/formatters";
import { TransactionType } from "../types/transaction";

export function DashboardPage() {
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
    return <LoadingState label="Loading dashboard" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  const summary = summaryQuery.data;
  const breakdown = (breakdownQuery.data ?? []).map((item, index) => ({
    ...item,
    fill: chartColors[index % chartColors.length]
  }));

  return (
    <>
      <PageHeader
        title="Dashboard"
        eyebrow={dayjs().format("MMMM D, YYYY")}
        action={
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))"
          },
          gap: 2
        }}
      >
        <MetricCard
          title="Income"
          value={formatCurrency(summary?.totalIncome ?? 0)}
          tone="success"
          icon={<TrendingUpIcon fontSize="small" />}
        />
        <MetricCard
          title="Expenses"
          value={formatCurrency(summary?.totalExpense ?? 0)}
          tone="error"
          icon={<TrendingDownIcon fontSize="small" />}
        />
        <MetricCard
          title="Balance"
          value={formatCurrency(summary?.balance ?? 0)}
          tone={(summary?.balance ?? 0) >= 0 ? "primary" : "warning"}
          icon={<AccountBalanceWalletIcon fontSize="small" />}
        />
        <MetricCard
          title="Transactions"
          value={`${summary?.transactionCount ?? 0}`}
          tone="neutral"
          icon={<ReceiptLongIcon fontSize="small" />}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "0.8fr 1.2fr" },
          gap: 2,
          mt: 2
        }}
      >
        <SectionCard title="Category Breakdown">
          {breakdown.length === 0 ? (
            <EmptyState title="No category spending yet" />
          ) : (
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={3}
                  >
                    {breakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>

        <SectionCard title={`${currentYear} Monthly Flow`}>
          {(monthlyQuery.data ?? []).length === 0 ? (
            <EmptyState title="No monthly report data yet" />
          ) : (
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyQuery.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="monthName" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => `$${Number(value)}`} width={70} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="totalIncome" name="Income" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="totalExpense" name="Expense" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>
      </Box>

      <Box sx={{ mt: 2 }}>
        <SectionCard title="Recent Transactions">
          {recentTransactions.length === 0 ? (
            <EmptyState title="No transactions yet" />
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentTransactions.map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell>{formatDate(transaction.date)}</TableCell>
                    <TableCell>{transaction.category}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          transaction.type === TransactionType.Income
                            ? "Income"
                            : "Expense"
                        }
                        color={
                          transaction.type === TransactionType.Income
                            ? "success"
                            : "error"
                        }
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>
      </Box>
    </>
  );
}
