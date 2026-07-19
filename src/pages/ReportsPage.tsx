import AssessmentIcon from "@mui/icons-material/Assessment";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputLabel from "@mui/material/InputLabel";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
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
import { useEffect, useMemo, useState, type MouseEvent } from "react";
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
import { ContextualDialog } from "../components/ContextualDialog";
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
import { getUserScopedItem, setUserScopedItem } from "../utils/storage";
import { formatCurrency, formatDate, formatPercent, getSelectedCurrency } from "../utils/formatters";
import {
  exportSectionsToCsv,
  exportSectionsToExcel,
  exportSectionsToPdf,
  type ExportSection
} from "../utils/reportExporters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

type ChartType = "line" | "bar" | "pie";
type ChartId = "monthlyTrends" | "topCategories" | "cashFlow" | "dailySpending" | "monthlyOverview" | "categoryComparison";
type ChartConfig = { id: ChartId; title: string; visible: boolean; type: ChartType; allowedTypes: ChartType[] };

const reportChartSettingsKey = "report-chart-settings";

const defaultChartConfig: ChartConfig[] = [
  { id: "monthlyTrends", title: "Monthly Trends", visible: true, type: "line", allowedTypes: ["line", "bar"] },
  { id: "topCategories", title: "Top Categories", visible: true, type: "pie", allowedTypes: ["pie", "bar"] },
  { id: "cashFlow", title: "Cash Flow", visible: true, type: "line", allowedTypes: ["line", "bar"] },
  { id: "dailySpending", title: "Daily Spending", visible: true, type: "bar", allowedTypes: ["bar", "line"] },
  { id: "monthlyOverview", title: "Monthly Overview", visible: false, type: "bar", allowedTypes: ["bar", "line"] },
  { id: "categoryComparison", title: "Category Comparison", visible: false, type: "bar", allowedTypes: ["bar", "pie"] }
];

function getInitialChartConfig() {
  try {
    const saved = JSON.parse(getUserScopedItem(reportChartSettingsKey) ?? "null") as Array<Partial<ChartConfig>> | null;
    if (!saved) return defaultChartConfig;

    return defaultChartConfig.map((item) => {
      const savedItem = saved.find((entry) => entry.id === item.id);
      return {
        ...item,
        visible: typeof savedItem?.visible === "boolean" ? savedItem.visible : item.visible,
        type: item.allowedTypes.includes(savedItem?.type as ChartType) ? (savedItem?.type as ChartType) : item.type
      };
    });
  } catch {
    return defaultChartConfig;
  }
}

function ChartContainer({ children }: { children: React.ReactNode }) {
  return <Box sx={{ height: { xs: 280, sm: 320 }, minWidth: 0 }}>{children}</Box>;
}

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
  const [chartConfig, setChartConfig] = useState<ChartConfig[]>(getInitialChartConfig);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);

  const monthlyQuery = useQuery({ queryKey: ["reports", "monthly", selectedYear], queryFn: () => reportService.getMonthlyReport(selectedYear) });
  const topCategoriesQuery = useQuery({ queryKey: ["reports", "top-categories", selectedYear], queryFn: () => reportService.getTopCategories(selectedYear, 10) });
  const trendsQuery = useQuery({ queryKey: ["reports", "trends", selectedYear], queryFn: () => reportService.getTrends(selectedYear) });
  const cashFlowQuery = useQuery({ queryKey: ["reports", "cash-flow", selectedYear], queryFn: () => reportService.getCashFlow(selectedYear) });
  const dailySpendingQuery = useQuery({ queryKey: ["reports", "daily-spending", selectedYear, selectedMonth], queryFn: () => reportService.getDailySpending(selectedYear, selectedMonth) });
  const calendarQuery = useQuery({ queryKey: ["reports", "calendar", selectedYear, selectedMonth], queryFn: () => reportService.getCalendar(selectedYear, selectedMonth) });
  const largestTransactionsQuery = useQuery({
    queryKey: ["reports", "largest-transactions", limit, typeFilter],
    queryFn: () => reportService.getLargestTransactions(limit, typeFilter === "all" ? undefined : typeFilter)
  });
  const categoryComparisonQuery = useQuery({ queryKey: ["reports", "category-comparison", selectedYear], queryFn: () => reportService.getCategoryComparison(selectedYear) });
  const statisticsQuery = useQuery({ queryKey: ["reports", "statistics", selectedYear], queryFn: () => reportService.getStatistics(selectedYear) });

  useEffect(() => setPage(0), [search, typeFilter, limit]);
  useEffect(() => setUserScopedItem(reportChartSettingsKey, JSON.stringify(chartConfig)), [chartConfig]);

  const largestTransactions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (largestTransactionsQuery.data ?? []).filter((transaction) =>
      !searchValue || [transaction.category, transaction.notes, transaction.type === TransactionType.Income ? "income" : "expense", formatDate(transaction.date)]
        .join(" ").toLowerCase().includes(searchValue)
    );

    return sortRows<LargestTransactionDto>(filtered, sortKey, sortDirection, {
      date: (transaction) => dayjs(transaction.date).valueOf(),
      category: (transaction) => transaction.category,
      type: (transaction) => transaction.type,
      amount: (transaction) => transaction.amount
    });
  }, [largestTransactionsQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(() => getPageRows(largestTransactions, page, rowsPerPage), [largestTransactions, page, rowsPerPage]);
  const queries = [monthlyQuery, topCategoriesQuery, trendsQuery, cashFlowQuery, dailySpendingQuery, calendarQuery, largestTransactionsQuery, categoryComparisonQuery, statisticsQuery];
  const isLoading = queries.some((query) => query.isLoading);
  const error = queries.find((query) => query.error)?.error;

  const handleSort = (key: string) => {
    if (sortKey === key) setSortDirection((current) => current === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDirection("asc"); }
  };

  const refresh = () => queries.forEach((query) => void query.refetch());

  if (isLoading) return <LoadingState label="Loading reports" />;
  if (error) return <ErrorState error={error} />;

  const statistics = statisticsQuery.data;
  const topCategories = (topCategoriesQuery.data ?? []).map((item, index) => ({ ...item, fill: chartColors[index % chartColors.length] }));
  const selectedMonthLabel = monthOptions.find((option) => option.value === selectedMonth)?.label ?? "Month";
  const visibleCharts = chartConfig.filter((chart) => chart.visible);

  const exportSections: ExportSection[] = [
    {
      title: "Financial Summary",
      headers: ["Year", "Currency", "Income", "Expenses", "Balance", "Transactions", "Top Expense Category"],
      rows: [[selectedYear, getSelectedCurrency(), formatCurrency(statistics?.totalIncome ?? 0), formatCurrency(statistics?.totalExpense ?? 0), formatCurrency(statistics?.balance ?? 0), statistics?.transactionCount ?? 0, statistics?.topExpenseCategory ?? "-"]]
    },
    {
      title: "Monthly Report",
      headers: ["Month", "Income", "Expense", "Balance", "Transactions"],
      rows: (monthlyQuery.data ?? []).map((item) => [item.monthName, formatCurrency(item.totalIncome), formatCurrency(item.totalExpense), formatCurrency(item.balance), item.transactionCount])
    },
    {
      title: "Top Categories",
      headers: ["Category", "Amount", "Percentage", "Transactions"],
      rows: topCategories.map((item) => [item.category, formatCurrency(item.amount), formatPercent(item.percentage), item.transactionCount])
    },
    {
      title: "Largest Transactions",
      headers: ["Date", "Category", "Type", "Notes", "Amount"],
      rows: largestTransactions.map((item) => [formatDate(item.date), item.category, item.type === TransactionType.Income ? "Income" : "Expense", item.notes || "-", formatCurrency(item.amount)])
    }
  ];

  const exportReport = (format: "csv" | "excel" | "pdf") => {
    const baseName = `financial-report-${selectedYear}`;
    if (format === "csv") exportSectionsToCsv(`${baseName}.csv`, exportSections);
    if (format === "excel") exportSectionsToExcel(`${baseName}.xls`, `Financial Report ${selectedYear}`, exportSections);
    if (format === "pdf") exportSectionsToPdf(`${baseName}.pdf`, `Financial Report ${selectedYear}`, exportSections);
    setExportAnchor(null);
  };

  const renderChart = (chart: ChartConfig) => {
    if (chart.id === "monthlyTrends") {
      const data = trendsQuery.data ?? [];
      if (!data.length) return <EmptyState title="No trend data" />;
      return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "line" ? (
        <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" tickLine={false} axisLine={false} /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Line type="monotone" dataKey="income" name="Income" stroke="#16a34a" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="expense" name="Expense" stroke="#dc2626" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="balance" name="Balance" stroke="#2563eb" strokeWidth={2} dot={false} /></LineChart>
      ) : (
        <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Bar dataKey="income" name="Income" fill="#16a34a" radius={[6,6,0,0]} /><Bar dataKey="expense" name="Expense" fill="#dc2626" radius={[6,6,0,0]} /></BarChart>
      )}</ResponsiveContainer></ChartContainer>;
    }

    if (chart.id === "topCategories") {
      if (!topCategories.length) return <EmptyState title="No expense categories" />;
      return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "pie" ? (
        <PieChart><Pie data={topCategories} dataKey="amount" nameKey="category" innerRadius={65} outerRadius={105} paddingAngle={3}>{topCategories.map((entry) => <Cell key={entry.categoryId} fill={entry.fill} />)}</Pie><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /></PieChart>
      ) : (
        <BarChart data={topCategories} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" /><YAxis type="category" dataKey="category" width={105} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Bar dataKey="amount" name="Expense" fill="#2F6B5F" radius={[0,6,6,0]} /></BarChart>
      )}</ResponsiveContainer></ChartContainer>;
    }

    if (chart.id === "cashFlow") {
      const data = cashFlowQuery.data ?? [];
      if (!data.length) return <EmptyState title="No cash flow data" />;
      return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "line" ? (
        <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Line type="monotone" dataKey="closingBalance" name="Closing Balance" stroke="#2F6B5F" strokeWidth={3} dot={false} /><Line type="monotone" dataKey="netCashFlow" name="Net Cash Flow" stroke="#C98248" strokeWidth={2} dot={false} /></LineChart>
      ) : (
        <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Bar dataKey="netCashFlow" name="Net Cash Flow" fill="#2F6B5F" radius={[6,6,0,0]} /><Bar dataKey="closingBalance" name="Closing Balance" fill="#C98248" radius={[6,6,0,0]} /></BarChart>
      )}</ResponsiveContainer></ChartContainer>;
    }

    if (chart.id === "dailySpending") {
      const data = dailySpendingQuery.data ?? [];
      if (!data.length) return <EmptyState title="No daily spending" />;
      return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "line" ? (
        <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Line type="monotone" dataKey="expense" name="Expense" stroke="#C75252" strokeWidth={2.5} /></LineChart>
      ) : (
        <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Bar dataKey="expense" name="Expense" fill="#C75252" radius={[6,6,0,0]} /></BarChart>
      )}</ResponsiveContainer></ChartContainer>;
    }

    if (chart.id === "monthlyOverview") {
      const data = monthlyQuery.data ?? [];
      if (!data.length) return <EmptyState title="No monthly data" />;
      return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "line" ? (
        <LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Line dataKey="totalIncome" name="Income" stroke="#16a34a" strokeWidth={2} /><Line dataKey="totalExpense" name="Expense" stroke="#dc2626" strokeWidth={2} /></LineChart>
      ) : (
        <BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="monthName" /><YAxis width={72} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /><Bar dataKey="totalIncome" name="Income" fill="#16a34a" radius={[6,6,0,0]} /><Bar dataKey="totalExpense" name="Expense" fill="#dc2626" radius={[6,6,0,0]} /></BarChart>
      )}</ResponsiveContainer></ChartContainer>;
    }

    const categoryData = (categoryComparisonQuery.data ?? []).map((item, index) => ({ ...item, fill: chartColors[index % chartColors.length] }));
    if (!categoryData.length) return <EmptyState title="No category comparison" />;
    return <ChartContainer><ResponsiveContainer width="100%" height="100%">{chart.type === "pie" ? (
      <PieChart><Pie data={categoryData} dataKey="totalExpense" nameKey="category" innerRadius={60} outerRadius={105}>{categoryData.map((entry) => <Cell key={entry.categoryId} fill={entry.fill} />)}</Pie><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Legend /></PieChart>
    ) : (
      <BarChart data={categoryData} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" /><YAxis type="category" dataKey="category" width={110} /><Tooltip formatter={(value) => formatCurrency(Number(value))} /><Bar dataKey="totalExpense" name="Expense" fill="#2F6B5F" radius={[0,6,6,0]} /></BarChart>
    )}</ResponsiveContainer></ChartContainer>;
  };

  return (
    <>
      <PageHeader
        title="Reports"
        eyebrow={`${selectedYear} analysis`}
        action={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<TuneRoundedIcon />} onClick={() => setCustomizeOpen(true)}>Customize</Button>
            <Button variant="contained" startIcon={<DownloadRoundedIcon />} onClick={(event: MouseEvent<HTMLElement>) => setExportAnchor(event.currentTarget)}>Export</Button>
          </Stack>
        }
      />

      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField label="Year" type="number" value={selectedYear} onChange={(event) => setSelectedYear(Number(event.target.value) || currentYear)} sx={{ width: { md: 140 } }} />
        <FormControl sx={{ minWidth: 180 }}><InputLabel id="report-month-label">Month</InputLabel><Select labelId="report-month-label" label="Month" value={selectedMonth} onChange={(event) => setSelectedMonth(Number(event.target.value))}>{monthOptions.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}</Select></FormControl>
        <TextField label="Largest limit" type="number" value={limit} inputProps={{ min: 1, max: 50 }} onChange={(event) => setLimit(Math.min(Math.max(Number(event.target.value) || 1, 1), 50))} sx={{ width: { md: 150 } }} />
        <FormControl sx={{ minWidth: 180 }}><InputLabel id="report-type-label">Type</InputLabel><Select labelId="report-type-label" label="Type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value === "all" ? "all" : Number(event.target.value) as TransactionType)}><MenuItem value="all">All</MenuItem>{transactionTypeOptions.map((option) => <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>)}</Select></FormControl>
        <Button variant="text" startIcon={<RefreshIcon />} onClick={refresh}>Refresh data</Button>
      </Stack>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2,1fr)", xl: "repeat(4,1fr)" }, gap: 2, mb: 2 }}>
        <MetricCard title="Income" value={formatCurrency(statistics?.totalIncome ?? 0)} tone="success" icon={<AssessmentIcon fontSize="small" />} />
        <MetricCard title="Expenses" value={formatCurrency(statistics?.totalExpense ?? 0)} tone="error" />
        <MetricCard title="Balance" value={formatCurrency(statistics?.balance ?? 0)} tone={(statistics?.balance ?? 0) >= 0 ? "primary" : "warning"} />
        <MetricCard title="Transactions" value={`${statistics?.transactionCount ?? 0}`} helper={`${statistics?.incomeTransactionCount ?? 0} income · ${statistics?.expenseTransactionCount ?? 0} expense`} />
      </Box>

      {visibleCharts.length === 0 ? (
        <SectionCard title="Report charts"><EmptyState title="No charts selected. Use Customize to add charts." /></SectionCard>
      ) : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "repeat(2,minmax(0,1fr))" }, gap: 2, mb: 2 }}>
          {visibleCharts.map((chart) => <SectionCard key={chart.id} title={chart.title} action={<Chip size="small" label={`${chart.type} chart`} variant="outlined" />}>{renderChart(chart)}</SectionCard>)}
        </Box>
      )}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "0.8fr 1.2fr" }, gap: 2 }}>
        <SectionCard title="Category Summary" subtitle={`${selectedYear} category performance`}>
          {(categoryComparisonQuery.data ?? []).length === 0 ? <EmptyState title="No categories" /> : (
            <Stack spacing={1.25}>{(categoryComparisonQuery.data ?? []).slice(0, 8).map((category) => (
              <Box key={category.categoryId} sx={{ p: 1.5, border: 1, borderColor: "divider", borderRadius: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" spacing={2}><Typography fontWeight={850}>{category.category}</Typography><Typography fontWeight={900}>{formatCurrency(category.totalExpense)}</Typography></Stack>
                <Typography variant="caption" color="text.secondary">Monthly average {formatCurrency(category.averageMonthlyExpense)} · {category.transactionCount} transactions</Typography>
              </Box>
            ))}</Stack>
          )}
        </SectionCard>

        <SectionCard title="Largest Transactions" subtitle="Search, filter, and export significant activity.">
          <TableToolbar search={search} onSearchChange={setSearch} onRefresh={() => void largestTransactionsQuery.refetch()} isRefreshing={largestTransactionsQuery.isFetching}><Chip size="small" label={`${largestTransactions.length} records`} variant="outlined" /></TableToolbar>
          {largestTransactions.length === 0 ? <EmptyState title="No transactions found" /> : (
            <>
              <Table className="mobile-card-table">
                <TableHead><TableRow>
                  <SortableTableCell sortKey="date" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>Date</SortableTableCell>
                  <SortableTableCell sortKey="category" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>Category</SortableTableCell>
                  <SortableTableCell sortKey="type" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>Type</SortableTableCell>
                  <TableCell>Notes</TableCell>
                  <SortableTableCell sortKey="amount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">Amount</SortableTableCell>
                </TableRow></TableHead>
                <TableBody>{pageRows.map((transaction) => (
                  <TableRow key={transaction.id} hover>
                    <TableCell data-label="Date">{formatDate(transaction.date)}</TableCell>
                    <TableCell data-label="Category" data-mobile="primary">{transaction.category}</TableCell>
                    <TableCell data-label="Type" data-mobile="hide"><Chip size="small" color={transaction.type === TransactionType.Income ? "success" : "error"} variant="outlined" label={transaction.type === TransactionType.Income ? "Income" : "Expense"} /></TableCell>
                    <TableCell data-label="Notes" data-mobile={transaction.notes ? undefined : "hide"}>{transaction.notes || "-"}</TableCell>
                    <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>{formatCurrency(transaction.amount)}</TableCell>
                  </TableRow>
                ))}</TableBody>
              </Table>
              <TablePagination component="div" count={largestTransactions.length} page={page} onPageChange={(_, nextPage) => setPage(nextPage)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(event) => { setRowsPerPage(Number(event.target.value)); setPage(0); }} rowsPerPageOptions={rowsPerPageOptions} />
            </>
          )}
        </SectionCard>
      </Box>

      <ContextualDialog open={customizeOpen} onClose={() => setCustomizeOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Customize report charts</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Add or remove charts and choose the visualization used for each report section. Your layout is saved in this browser.</Typography>
          <Stack spacing={1.25}>{chartConfig.map((chart) => (
            <Box key={chart.id} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 150px" }, gap: 1.5, alignItems: "center", p: 1.5, border: 1, borderColor: "divider", borderRadius: 2.5 }}>
              <FormControlLabel control={<Switch checked={chart.visible} onChange={(event) => setChartConfig((current) => current.map((item) => item.id === chart.id ? { ...item, visible: event.target.checked } : item))} />} label={<Box><Typography fontWeight={850}>{chart.title}</Typography><Typography variant="caption" color="text.secondary">{chart.visible ? "Shown in report" : "Hidden from report"}</Typography></Box>} />
              <FormControl size="small" disabled={!chart.visible}><InputLabel id={`${chart.id}-type-label`}>Chart type</InputLabel><Select labelId={`${chart.id}-type-label`} label="Chart type" value={chart.type} onChange={(event) => setChartConfig((current) => current.map((item) => item.id === chart.id ? { ...item, type: event.target.value as ChartType } : item))}>{chart.allowedTypes.map((type) => <MenuItem key={type} value={type}>{type[0].toUpperCase() + type.slice(1)}</MenuItem>)}</Select></FormControl>
            </Box>
          ))}</Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}><Button startIcon={<RestartAltRoundedIcon />} onClick={() => setChartConfig(defaultChartConfig)}>Reset</Button><Button variant="contained" onClick={() => setCustomizeOpen(false)}>Done</Button></DialogActions>
      </ContextualDialog>

      <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)} slotProps={{ paper: { sx: { minWidth: 210, mt: 1 } } }}>
        <MenuItem onClick={() => exportReport("csv")}>Export to CSV</MenuItem>
        <MenuItem onClick={() => exportReport("excel")}>Export to Excel</MenuItem>
        <MenuItem onClick={() => exportReport("pdf")}>Export to PDF</MenuItem>
      </Menu>
    </>
  );
}
