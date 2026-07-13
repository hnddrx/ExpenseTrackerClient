import RefreshIcon from "@mui/icons-material/Refresh";
import AssessmentIcon from "@mui/icons-material/Assessment";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MetricCard } from "../components/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { reportService } from "../services/reportService";
import type { LargestTransactionDto } from "../types/report";
import { TransactionType } from "../types/transaction";
import {
  chartColors,
  currentYear,
  monthOptions,
  rowsPerPageOptions,
  transactionTypeOptions
} from "../utils/constants";
import {
  formatCurrency,
  formatDate,
  formatPercent
} from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

export function ReportsPage() {
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [limit, setLimit] = useState(10);
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("amount");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const monthlyQuery = useQuery({
    queryKey: ["reports", "monthly", selectedYear],
    queryFn: () => reportService.getMonthlyReport(selectedYear)
  });
  const topCategoriesQuery = useQuery({
    queryKey: ["reports", "top-categories", selectedYear],
    queryFn: () => reportService.getTopCategories(selectedYear, 10)
  });
  const trendsQuery = useQuery({
    queryKey: ["reports", "trends", selectedYear],
    queryFn: () => reportService.getTrends(selectedYear)
  });
  const cashFlowQuery = useQuery({
    queryKey: ["reports", "cash-flow", selectedYear],
    queryFn: () => reportService.getCashFlow(selectedYear)
  });
  const dailySpendingQuery = useQuery({
    queryKey: ["reports", "daily-spending", selectedYear, selectedMonth],
    queryFn: () => reportService.getDailySpending(selectedYear, selectedMonth)
  });
  const calendarQuery = useQuery({
    queryKey: ["reports", "calendar", selectedYear, selectedMonth],
    queryFn: () => reportService.getCalendar(selectedYear, selectedMonth)
  });
  const largestTransactionsQuery = useQuery({
    queryKey: ["reports", "largest-transactions", limit, typeFilter],
    queryFn: () =>
      reportService.getLargestTransactions(
        limit,
        typeFilter === "all" ? undefined : typeFilter
      )
  });
  const categoryComparisonQuery = useQuery({
    queryKey: ["reports", "category-comparison", selectedYear],
    queryFn: () => reportService.getCategoryComparison(selectedYear)
  });
  const statisticsQuery = useQuery({
    queryKey: ["reports", "statistics", selectedYear],
    queryFn: () => reportService.getStatistics(selectedYear)
  });

  useEffect(() => {
    setPage(0);
  }, [search, typeFilter, limit]);

  const largestTransactions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (largestTransactionsQuery.data ?? []).filter((transaction) => {
      if (!searchValue) {
        return true;
      }

      return [
        transaction.category,
        transaction.notes,
        transaction.type === TransactionType.Income ? "income" : "expense",
        formatDate(transaction.date)
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows<LargestTransactionDto>(filtered, sortKey, sortDirection, {
      date: (transaction) => dayjs(transaction.date).valueOf(),
      category: (transaction) => transaction.category,
      type: (transaction) => transaction.type,
      amount: (transaction) => transaction.amount
    });
  }, [largestTransactionsQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(
    () => getPageRows(largestTransactions, page, rowsPerPage),
    [largestTransactions, page, rowsPerPage]
  );

  const isLoading =
    monthlyQuery.isLoading ||
    topCategoriesQuery.isLoading ||
    trendsQuery.isLoading ||
    cashFlowQuery.isLoading ||
    dailySpendingQuery.isLoading ||
    calendarQuery.isLoading ||
    largestTransactionsQuery.isLoading ||
    categoryComparisonQuery.isLoading ||
    statisticsQuery.isLoading;
  const error =
    monthlyQuery.error ||
    topCategoriesQuery.error ||
    trendsQuery.error ||
    cashFlowQuery.error ||
    dailySpendingQuery.error ||
    calendarQuery.error ||
    largestTransactionsQuery.error ||
    categoryComparisonQuery.error ||
    statisticsQuery.error;

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  };

  const refresh = () => {
    void monthlyQuery.refetch();
    void topCategoriesQuery.refetch();
    void trendsQuery.refetch();
    void cashFlowQuery.refetch();
    void dailySpendingQuery.refetch();
    void calendarQuery.refetch();
    void largestTransactionsQuery.refetch();
    void categoryComparisonQuery.refetch();
    void statisticsQuery.refetch();
  };

  if (isLoading) {
    return <LoadingState label="Loading reports" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  const statistics = statisticsQuery.data;
  const topCategories = (topCategoriesQuery.data ?? []).map((item, index) => ({
    ...item,
    fill: chartColors[index % chartColors.length]
  }));

  return (
    <>
      <PageHeader
        title="Reports"
        eyebrow={`${selectedYear} analysis`}
        action={
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={refresh}>
            Refresh
          </Button>
        }
      />

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          label="Year"
          type="number"
          size="small"
          value={selectedYear}
          onChange={(event) => setSelectedYear(Number(event.target.value) || currentYear)}
          sx={{ width: { md: 140 } }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="report-month-label">Month</InputLabel>
          <Select
            labelId="report-month-label"
            label="Month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(Number(event.target.value))}
          >
            {monthOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          label="Largest Limit"
          type="number"
          size="small"
          value={limit}
          inputProps={{ min: 1, max: 50 }}
          onChange={(event) => {
            const value = Number(event.target.value);
            setLimit(Math.min(Math.max(value || 1, 1), 50));
          }}
          sx={{ width: { md: 150 } }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="report-type-label">Type</InputLabel>
          <Select
            labelId="report-type-label"
            label="Type"
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(
                event.target.value === "all"
                  ? "all"
                  : (Number(event.target.value) as TransactionType)
              )
            }
          >
            <MenuItem value="all">All</MenuItem>
            {transactionTypeOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2
        }}
      >
        <MetricCard
          title="Income"
          value={formatCurrency(statistics?.totalIncome ?? 0)}
          tone="success"
          icon={<AssessmentIcon fontSize="small" />}
        />
        <MetricCard title="Expenses" value={formatCurrency(statistics?.totalExpense ?? 0)} tone="error" />
        <MetricCard
          title="Balance"
          value={formatCurrency(statistics?.balance ?? 0)}
          tone={(statistics?.balance ?? 0) >= 0 ? "primary" : "warning"}
        />
        <MetricCard
          title="Transactions"
          value={`${statistics?.transactionCount ?? 0}`}
          helper={`${statistics?.incomeTransactionCount ?? 0} income, ${statistics?.expenseTransactionCount ?? 0} expense`}
          tone="neutral"
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "1.2fr 0.8fr" },
          gap: 2,
          mb: 2
        }}
      >
        <SectionCard title="Monthly Trends">
          {(trendsQuery.data ?? []).length === 0 ? (
            <EmptyState title="No trend data" />
          ) : (
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendsQuery.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="monthName" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => `$${Number(value)}`} width={72} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#16a34a" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#dc2626" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="balance" name="Balance" stroke="#2563eb" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>

        <SectionCard title="Top Categories">
          {topCategories.length === 0 ? (
            <EmptyState title="No expense categories" />
          ) : (
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategories}
                    dataKey="amount"
                    nameKey="category"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={3}
                  >
                    {topCategories.map((entry) => (
                      <Cell key={entry.categoryId} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, _name, entry) => [
                      `${formatCurrency(Number(value))} (${formatPercent(
                        Number(entry.payload?.percentage ?? 0)
                      )})`,
                      "Expense"
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "1fr 1fr" },
          gap: 2,
          mb: 2
        }}
      >
        <SectionCard title="Cash Flow">
          {(cashFlowQuery.data ?? []).length === 0 ? (
            <EmptyState title="No cash flow data" />
          ) : (
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cashFlowQuery.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="monthName" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => `$${Number(value)}`} width={72} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Line type="monotone" dataKey="netCashFlow" name="Net Cash Flow" stroke="#2563eb" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="closingBalance" name="Closing Balance" stroke="#16a34a" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>

        <SectionCard title={`${dayjs(`${selectedYear}-${selectedMonth}-01`).format("MMMM")} Daily Spending`}>
          {(dailySpendingQuery.data ?? []).length === 0 ? (
            <EmptyState title="No daily spending data" />
          ) : (
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySpendingQuery.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => `$${Number(value)}`} width={72} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="expense" name="Expense" fill="#dc2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>
      </Box>

      <Box sx={{ mb: 2 }}>
        <SectionCard title="Category Comparison">
          {(categoryComparisonQuery.data ?? []).length === 0 ? (
            <EmptyState title="No category comparison data" />
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Total Expense</TableCell>
                    <TableCell align="right">Monthly Average</TableCell>
                    <TableCell align="right">Transactions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(categoryComparisonQuery.data ?? []).map((category) => (
                    <TableRow key={category.categoryId} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            sx={{
                              width: 14,
                              height: 14,
                              borderRadius: 0.75,
                              bgcolor: category.color,
                              border: 1,
                              borderColor: "divider"
                            }}
                          />
                          <Typography fontWeight={800}>{category.category}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        {formatCurrency(category.totalExpense)}
                      </TableCell>
                      <TableCell align="right">{formatCurrency(category.averageMonthlyExpense)}</TableCell>
                      <TableCell align="right">{category.transactionCount}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </SectionCard>
      </Box>

      <SectionCard
        title={`${largestTransactions.length} Largest Transactions`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={largestTransactionsQuery.isFetching}
          />
        }
      >
        {largestTransactions.length === 0 ? (
          <EmptyState title="No matching transactions" />
        ) : (
          <>
            <Box sx={{ overflowX: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="date" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Date
                    </SortableTableCell>
                    <SortableTableCell sortKey="category" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Category
                    </SortableTableCell>
                    <SortableTableCell sortKey="type" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Type
                    </SortableTableCell>
                    <TableCell>Notes</TableCell>
                    <SortableTableCell sortKey="amount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Amount
                    </SortableTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((transaction) => (
                    <TableRow key={transaction.id} hover>
                      <TableCell>{formatDate(transaction.date)}</TableCell>
                      <TableCell>{transaction.category}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={transaction.type === TransactionType.Income ? "Income" : "Expense"}
                          color={transaction.type === TransactionType.Income ? "success" : "error"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{transaction.notes || "-"}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <TablePagination
              component="div"
              count={largestTransactions.length}
              page={page}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={rowsPerPageOptions}
              onPageChange={(_, nextPage) => setPage(nextPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(Number(event.target.value));
                setPage(0);
              }}
            />
          </>
        )}
      </SectionCard>
    </>
  );
}
