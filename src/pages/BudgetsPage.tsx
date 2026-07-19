import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import Alert from "@mui/material/Alert";
import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import InputLabel from "@mui/material/InputLabel";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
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
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis
} from "recharts";
import { z } from "zod";
import { CategoryIcon } from "../components/CategoryIcon";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ContextualDialog } from "../components/ContextualDialog";
import { MetricCard } from "../components/MetricCard";
import { MonetaryField } from "../components/MonetaryField";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { accountService } from "../services/accountService";
import { budgetService } from "../services/budgetService";
import { categoryService } from "../services/categoryService";
import { recurringTransactionService } from "../services/recurringTransactionService";
import type { BudgetDto } from "../types/budget";
import type { CategoryDto } from "../types/category";
import { TransactionType } from "../types/transaction";
import {
  currentYear,
  monthOptions,
  rowsPerPageOptions
} from "../utils/constants";
import {
  formatCurrency,
  formatMonth,
  formatPercent,
  getApiErrorMessage
} from "../utils/formatters";
import { getTotalAccountAmount } from "../utils/budget";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const budgetSchema = z.object({
  categoryId: z.coerce.number().min(1, "Category is required."),
  year: z.coerce.number().int().min(2000).max(9999),
  month: z.coerce.number().int().min(1).max(12),
  amount: z.coerce.number().positive("Amount must be greater than zero.").max(999999999)
});

const BUDGET_ACCOUNT_SELECTION_STORAGE_KEY = "budgets:selected-account-ids";

function getStoredBudgetAccountIds() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsedValue: unknown = JSON.parse(
      window.localStorage.getItem(BUDGET_ACCOUNT_SELECTION_STORAGE_KEY) ?? "[]"
    );

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(
      (value): value is number =>
        typeof value === "number" && Number.isInteger(value) && value > 0
    );
  } catch {
    return [];
  }
}

type BudgetFormValues = z.infer<typeof budgetSchema>;

function toBudgetFormValues(budget: BudgetDto): BudgetFormValues {
  return {
    categoryId: budget.categoryId,
    year: budget.year,
    month: budget.month,
    amount: budget.amount
  };
}

type BudgetDialogProps = {
  open: boolean;
  initialValue: BudgetFormValues | null;
  isEditing: boolean;
  categories: CategoryDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: BudgetFormValues) => void;
};

function BudgetDialog({
  open,
  initialValue,
  isEditing,
  categories,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: BudgetDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      categoryId: 0,
      year: currentYear,
      month: new Date().getMonth() + 1,
      amount: 0
    }
  });

  useEffect(() => {
    reset({
      categoryId: initialValue?.categoryId ?? categories[0]?.id ?? 0,
      year: initialValue?.year ?? currentYear,
      month: initialValue?.month ?? new Date().getMonth() + 1,
      amount: initialValue?.amount ?? 0
    });
  }, [categories, initialValue, open, reset]);

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isEditing ? "Edit Budget" : initialValue ? "Duplicate Budget" : "New Budget"}
      </DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="budget-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error && <Alert severity="error">{error}</Alert>}
          {categories.length === 0 && (
            <Alert severity="warning">Create a category before adding budgets.</Alert>
          )}
          <Controller
            name="categoryId"
            control={control}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={Boolean(fieldState.error)}>
                <InputLabel id="budget-category-label">Category</InputLabel>
                <Select
                  {...field}
                  labelId="budget-category-label"
                  label="Category"
                  disabled={isEditing || categories.length === 0}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{fieldState.error?.message}</FormHelperText>
              </FormControl>
            )}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="year"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Year"
                  type="number"
                  disabled={isEditing}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="month"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="budget-month-label">Month</InputLabel>
                  <Select
                    {...field}
                    labelId="budget-month-label"
                    label="Month"
                    disabled={isEditing}
                  >
                    {monthOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </Stack>
          <MonetaryField
            name="amount"
            control={control}
            label="Budget Amount"
            allowNegative={false}
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="budget-form"
          variant="contained"
          disabled={
            isSubmitting ||
            categories.length === 0 ||
            (isEditing && !isDirty)
          }
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </ContextualDialog>
  );
}

type BudgetFundingStatus = "fully_funded" | "warning" | "underfunded";

const MONEY_EPSILON = 0.005;

function getBudgetFundingStatus(
  remainingBudget: number,
  selectedAccountBalance: number
): BudgetFundingStatus {
  if (selectedAccountBalance + MONEY_EPSILON >= remainingBudget) {
    return "fully_funded";
  }

  const coveragePercentage =
    remainingBudget <= MONEY_EPSILON
      ? 100
      : Math.max(0, (selectedAccountBalance / remainingBudget) * 100);

  return coveragePercentage >= 80 ? "warning" : "underfunded";
}

function getBudgetFundingStatusLabel(status: BudgetFundingStatus) {
  if (status === "fully_funded") {
    return "Fully Funded";
  }

  if (status === "warning") {
    return "Funding Warning";
  }

  return "Underfunded";
}

function getBudgetFundingStatusColor(status: BudgetFundingStatus) {
  if (status === "underfunded") {
    return "error" as const;
  }

  if (status === "warning") {
    return "warning" as const;
  }

  return "success" as const;
}

function getAlertColor(alertLevel: string) {
  if (alertLevel === "Over Budget") {
    return "error" as const;
  }

  if (alertLevel === "Warning") {
    return "warning" as const;
  }

  return "success" as const;
}

function getSpendingStatusColor(status: string) {
  if (status === "Over Budget") {
    return "error" as const;
  }

  if (status === "Warning") {
    return "warning" as const;
  }

  if (status === "Safe") {
    return "success" as const;
  }

  return "default" as const;
}

export function BudgetsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] =
    useState<BudgetFormValues | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedAccountIds, setSelectedAccountIds] = useState<number[]>(
    getStoredBudgetAccountIds
  );
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("period");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const budgetsQuery = useQuery({
    queryKey: ["budgets"],
    queryFn: budgetService.getBudgets
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const recurringQuery = useQuery({
    queryKey: ["recurring-transactions"],
    queryFn: recurringTransactionService.getRecurringTransactions,
    retry: false
  });
  const summaryQuery = useQuery({
    queryKey: ["budgets", "summary", selectedYear, selectedMonth],
    queryFn: () => budgetService.getSummary(selectedYear, selectedMonth)
  });
  const alertsQuery = useQuery({
    queryKey: ["budgets", "alerts", selectedYear, selectedMonth],
    queryFn: () => budgetService.getAlerts(selectedYear, selectedMonth)
  });
  const budgetVsActualQuery = useQuery({
    queryKey: ["budgets", "budget-vs-actual", selectedYear, selectedMonth],
    queryFn: () => budgetService.getBudgetVsActual(selectedYear, selectedMonth)
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  useEffect(() => {
    if (!accountsQuery.data) {
      return;
    }

    const availableAccountIds = new Set(accountsQuery.data.map((account) => account.id));
    setSelectedAccountIds((currentIds) =>
      currentIds.filter((accountId) => availableAccountIds.has(accountId))
    );
  }, [accountsQuery.data]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BUDGET_ACCOUNT_SELECTION_STORAGE_KEY,
        JSON.stringify(selectedAccountIds)
      );
    } catch {
      // Keep the selection in memory when browser storage is unavailable.
    }
  }, [selectedAccountIds]);

  const summaryByBudgetId = useMemo(
    () => new Map((summaryQuery.data ?? []).map((summary) => [summary.budgetId, summary])),
    [summaryQuery.data]
  );

  const recurringByCategoryId = useMemo(() => {
    const result = new Map<number, { count: number; amount: number }>();

    for (const item of recurringQuery.data ?? []) {
      if (!item.isActive || item.type !== TransactionType.Expense) continue;
      const current = result.get(item.categoryId) ?? { count: 0, amount: 0 };
      result.set(item.categoryId, {
        count: current.count + 1,
        amount: current.amount + item.amount
      });
    }

    return result;
  }, [recurringQuery.data]);

  const budgets = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (budgetsQuery.data ?? []).filter((budget) => {
      if (!searchValue) {
        return true;
      }

      return [budget.category, `${budget.year}`, formatMonth(budget.year, budget.month)]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      category: (budget) => budget.category,
      period: (budget) => budget.year * 100 + budget.month,
      amount: (budget) => budget.amount,
      used: (budget) => summaryByBudgetId.get(budget.id)?.percentageUsed ?? 0
    });
  }, [budgetsQuery.data, search, sortDirection, sortKey, summaryByBudgetId]);

  const pageRows = useMemo(
    () => getPageRows(budgets, page, rowsPerPage),
    [budgets, page, rowsPerPage]
  );

  const monthlySummary = summaryQuery.data ?? [];
  const periodBudgets = (budgetsQuery.data ?? []).filter(
    (budget) => budget.year === selectedYear && budget.month === selectedMonth
  );
  const totalBudget = periodBudgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalActual = monthlySummary.reduce((sum, item) => sum + item.actual, 0);
  const remainingBudget = Math.max(totalBudget - totalActual, 0);
  const budgetOverspend = Math.max(totalActual - totalBudget, 0);
  const totalUsedPercentage = totalBudget <= 0 ? 0 : (totalActual / totalBudget) * 100;
  const availableAccounts = accountsQuery.data ?? [];
  const selectedBudgetAccounts = availableAccounts.filter((account) =>
    selectedAccountIds.includes(account.id)
  );
  const activeAccounts = availableAccounts.filter((account) => account.isActive);
  const allActiveAccountsSelected =
    activeAccounts.length > 0 &&
    activeAccounts.every((account) => selectedAccountIds.includes(account.id));
  const totalSelectedAccountBalance = getTotalAccountAmount(selectedBudgetAccounts);

  // Account balances already decrease when budgeted transactions are posted.
  // Compare the current balance with the remaining budget, not the original budget,
  // so the same expense is not counted twice.
  const fundingDifference = totalSelectedAccountBalance - remainingBudget;
  const isFundingBalanced = Math.abs(fundingDifference) < MONEY_EPSILON;
  const fundingCoveragePercentage =
    remainingBudget <= MONEY_EPSILON
      ? 100
      : Math.max(0, (totalSelectedAccountBalance / remainingBudget) * 100);
  const budgetFundingStatus =
    selectedBudgetAccounts.length > 0
      ? getBudgetFundingStatus(remainingBudget, totalSelectedAccountBalance)
      : null;

  const invalidateBudgetSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["budgets"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: BudgetFormValues) => {
      if (editingBudget) {
        return budgetService.updateBudget(editingBudget.id, {
          amount: values.amount
        });
      }

      return budgetService.createBudget({
        categoryId: values.categoryId,
        year: values.year,
        month: values.month,
        amount: values.amount
      });
    },
    onSuccess: async () => {
      await invalidateBudgetSurfaces();
      setDialogOpen(false);
      setEditingBudget(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => budgetService.deleteBudget(id),
    onSuccess: async () => {
      await invalidateBudgetSurfaces();
      setDeletingBudget(null);
    }
  });

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  };

  const refresh = () => {
    void budgetsQuery.refetch();
    void categoriesQuery.refetch();
    void accountsQuery.refetch();
    void recurringQuery.refetch();
    void summaryQuery.refetch();
    void alertsQuery.refetch();
    void budgetVsActualQuery.refetch();
  };

  const openCreate = () => {
    setEditingBudget(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (budget: BudgetDto) => {
    setEditingBudget(budget);
    setDialogInitialValue(toBudgetFormValues(budget));
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (budget: BudgetDto) => {
    setEditingBudget(null);
    setDialogInitialValue(toBudgetFormValues(budget));
    setFormError(null);
    setDialogOpen(true);
  };

  const loading =
    budgetsQuery.isLoading ||
    categoriesQuery.isLoading ||
    accountsQuery.isLoading ||
    summaryQuery.isLoading ||
    alertsQuery.isLoading ||
    budgetVsActualQuery.isLoading;
  const error =
    budgetsQuery.error ||
    categoriesQuery.error ||
    accountsQuery.error ||
    summaryQuery.error ||
    alertsQuery.error ||
    budgetVsActualQuery.error;

  if (loading) {
    return <LoadingState label="Loading budgets" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  return (
    <>
      <PageHeader
        title="Budgets"
        eyebrow={formatMonth(selectedYear, selectedMonth)}
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New Budget
          </Button>
        }
      />

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 2 }}>
        <TextField
          label="Year"
          type="number"
          size="small"
          value={selectedYear}
          onChange={(event) => setSelectedYear(Number(event.target.value) || currentYear)}
          sx={{ width: { sm: 140 } }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel id="budget-filter-month-label">Month</InputLabel>
          <Select
            labelId="budget-filter-month-label"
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
      </Stack>

      <Box sx={{ mb: 2 }}>
        <SectionCard
          title="Budget Funding Accounts"
          subtitle="Choose the accounts that will fund the budgets for the selected month."
        >
          <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            <Stack spacing={0.75} sx={{ width: "100%", minWidth: 0 }}>
              <Typography
                component="label"
                htmlFor="budget-funding-accounts"
                variant="body2"
                fontWeight={700}
                color="text.primary"
              >
                Accounts used to fund all budgets
              </Typography>

              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={1.25}
                alignItems={{ xs: "stretch", md: "flex-start" }}
                sx={{ width: "100%", minWidth: 0 }}
              >
                <Autocomplete
                  multiple
                  fullWidth
                  disableCloseOnSelect
                  options={availableAccounts}
                  value={selectedBudgetAccounts}
                  getOptionLabel={(account) => account.name}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  getOptionDisabled={(account) =>
                    !account.isActive && !selectedAccountIds.includes(account.id)
                  }
                  onChange={(_, selectedAccounts) =>
                    setSelectedAccountIds(selectedAccounts.map((account) => account.id))
                  }
                  sx={{
                    flex: 1,
                    width: "100%",
                    minWidth: 0,
                    "& .MuiOutlinedInput-root": {
                      minHeight: 56,
                      borderRadius: 2.5,
                      alignItems: "center",
                      flexWrap: "wrap",
                      py: 0.5
                    },
                    "& .MuiAutocomplete-tag": {
                      maxWidth: { xs: 180, sm: 240 }
                    }
                  }}
                  renderTags={(selectedAccounts, getTagProps) =>
                    selectedAccounts.map((account, index) => {
                      const { key, ...tagProps } = getTagProps({ index });

                      return (
                        <Chip
                          key={key}
                          {...tagProps}
                          size="small"
                          label={
                            <Stack
                              direction="row"
                              spacing={0.75}
                              alignItems="center"
                              sx={{ minWidth: 0 }}
                            >
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  bgcolor: account.color,
                                  flexShrink: 0
                                }}
                              />
                              <Box
                                component="span"
                                sx={{
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap"
                                }}
                              >
                                {account.name}
                              </Box>
                            </Stack>
                          }
                        />
                      );
                    })
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      id="budget-funding-accounts"
                      placeholder={
                        selectedBudgetAccounts.length === 0
                          ? "Select one or more accounts"
                          : undefined
                      }
                      helperText={`Used for the ${formatMonth(
                        selectedYear,
                        selectedMonth
                      )} budget funding comparison.`}
                      inputProps={{
                        ...params.inputProps,
                        "aria-label": "Accounts used to fund all budgets"
                      }}
                    />
                  )}
                />

                <Tooltip
                  title={
                    allActiveAccountsSelected
                      ? "All active accounts are already selected"
                      : `Select all ${activeAccounts.length} active accounts`
                  }
                >
                  <span>
                    <Button
                      variant="outlined"
                      startIcon={<DoneAllRoundedIcon />}
                      onClick={() =>
                        setSelectedAccountIds(activeAccounts.map((account) => account.id))
                      }
                      disabled={activeAccounts.length === 0 || allActiveAccountsSelected}
                      sx={{
                        minHeight: 56,
                        width: { xs: "100%", md: "auto" },
                        px: 2.25,
                        borderRadius: 2.5,
                        whiteSpace: "nowrap",
                        textTransform: "none",
                        fontWeight: 800,
                        borderWidth: 1.5,
                        borderColor: "primary.main",
                        color: "primary.main",
                        bgcolor: "background.paper",
                        boxShadow: "none",
                        "&:hover": {
                          borderWidth: 1.5,
                          borderColor: "primary.dark",
                          bgcolor: "action.hover",
                          boxShadow: "none"
                        },
                        "&.Mui-disabled": {
                          borderWidth: 1.5,
                          borderColor: "divider",
                          bgcolor: "action.disabledBackground",
                          color: "text.disabled"
                        }
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Box component="span">
                          {allActiveAccountsSelected
                            ? "All active selected"
                            : "Select all active"}
                        </Box>
                        <Box
                          component="span"
                          sx={{
                            minWidth: 24,
                            height: 24,
                            px: 0.75,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: 999,
                            bgcolor: allActiveAccountsSelected
                              ? "action.selected"
                              : "primary.main",
                            color: allActiveAccountsSelected
                              ? "text.disabled"
                              : "primary.contrastText",
                            fontSize: "0.75rem",
                            fontWeight: 900
                          }}
                        >
                          {activeAccounts.length}
                        </Box>
                      </Stack>
                    </Button>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  xl: "repeat(4, 1fr)"
                },
                gap: 2
              }}
            >
              <MetricCard
                title="Selected Account Balance"
                value={formatCurrency(totalSelectedAccountBalance)}
                helper={`${selectedBudgetAccounts.length} account${
                  selectedBudgetAccounts.length === 1 ? "" : "s"
                } selected`}
                tone="primary"
              />
              <MetricCard
                title="Total Budgeted"
                value={formatCurrency(totalBudget)}
                helper={formatMonth(selectedYear, selectedMonth)}
                tone="neutral"
              />
              <MetricCard
                title="Budget Spent"
                value={formatCurrency(totalActual)}
                helper={`${formatPercent(totalUsedPercentage)} of total budget used`}
                tone={
                  budgetOverspend > MONEY_EPSILON
                    ? "error"
                    : totalUsedPercentage >= 80
                      ? "warning"
                      : "neutral"
                }
              />
              <MetricCard
                title={budgetOverspend > MONEY_EPSILON ? "Budget Overspent" : "Remaining Budget"}
                value={formatCurrency(
                  budgetOverspend > MONEY_EPSILON ? budgetOverspend : remainingBudget
                )}
                helper={
                  budgetOverspend > MONEY_EPSILON
                    ? "Actual spending exceeds the total budget"
                    : "Total budget minus budgeted expenses"
                }
                tone={budgetOverspend > MONEY_EPSILON ? "error" : "success"}
              />
              <MetricCard
                title={
                  selectedBudgetAccounts.length === 0
                    ? "Funding Difference"
                    : isFundingBalanced
                      ? "Fully Allocated"
                      : fundingDifference > 0
                        ? "Funding Surplus"
                        : "Funding Shortfall"
                }
                value={
                  selectedBudgetAccounts.length === 0
                    ? "—"
                    : formatCurrency(Math.abs(fundingDifference))
                }
                helper={
                  selectedBudgetAccounts.length === 0
                    ? "Select accounts to compare available funding"
                    : isFundingBalanced
                      ? "Current account balance exactly covers the remaining budget"
                      : fundingDifference > 0
                        ? "Amount left after covering the remaining budget"
                        : "Additional funding needed to cover the remaining budget"
                }
                tone={
                  selectedBudgetAccounts.length === 0
                    ? "neutral"
                    : fundingDifference < -MONEY_EPSILON
                      ? "error"
                      : "success"
                }
              />
              <MetricCard
                title="Budget Funding Status"
                value={
                  budgetFundingStatus
                    ? getBudgetFundingStatusLabel(budgetFundingStatus)
                    : "Select accounts"
                }
                helper={
                  !budgetFundingStatus
                    ? "No funding accounts selected"
                    : remainingBudget <= MONEY_EPSILON
                      ? "There is no remaining budget left to fund"
                      : `${formatPercent(fundingCoveragePercentage)} of the remaining budget is funded`
                }
                tone={
                  budgetFundingStatus
                    ? getBudgetFundingStatusColor(budgetFundingStatus)
                    : "neutral"
                }
              />
            </Box>
          </Stack>
        </SectionCard>
      </Box>

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "1.25fr 0.75fr" },
          gap: 2,
          mb: 2
        }}
      >
        <SectionCard title="Budget vs Actual">
          {(budgetVsActualQuery.data ?? []).length === 0 ? (
            <EmptyState title="No budget report data for this month" />
          ) : (
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetVsActualQuery.data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" tickLine={false} axisLine={false} />
                  <YAxis tickFormatter={(value) => `$${Number(value)}`} width={72} />
                  <ChartTooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="budget" name="Budget" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" name="Actual" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </SectionCard>

        <SectionCard title="Alerts">
          {(alertsQuery.data ?? []).length === 0 ? (
            <EmptyState title="No budget alerts for this month" />
          ) : (
            <Stack spacing={1.25}>
              {(alertsQuery.data ?? []).slice(0, 6).map((alert) => (
                <Alert key={alert.budgetId} severity={getAlertColor(alert.alertLevel)}>
                  <Typography fontWeight={800}>{alert.category}</Typography>
                  <Typography variant="body2">{alert.message}</Typography>
                </Alert>
              ))}
            </Stack>
          )}
        </SectionCard>
      </Box>

      <SectionCard
        title={`${budgets.length} Budgets`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={
              budgetsQuery.isFetching ||
              categoriesQuery.isFetching ||
              accountsQuery.isFetching ||
              recurringQuery.isFetching ||
              summaryQuery.isFetching ||
              alertsQuery.isFetching ||
              budgetVsActualQuery.isFetching
            }
          />
        }
      >
        {budgets.length === 0 ? (
          <EmptyState
            title="No budgets found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Budget
              </Button>
            }
          />
        ) : (
          <>
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="category" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Category
                    </SortableTableCell>
                    <SortableTableCell sortKey="period" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Period
                    </SortableTableCell>
                    <SortableTableCell sortKey="amount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Budget
                    </SortableTableCell>
                    <SortableTableCell sortKey="used" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Utilization
                    </SortableTableCell>
                    <TableCell>Recurring commitment</TableCell>
                    <TableCell>Spending Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((budget) => {
                    const summary = summaryByBudgetId.get(budget.id);
                    const percentageUsed = summary?.percentageUsed ?? 0;
                    const spendingStatus = summary
                      ? summary.isOverBudget
                        ? "Over Budget"
                        : percentageUsed >= 80
                          ? "Warning"
                          : "Safe"
                      : "-";

                    return (
                      <TableRow key={budget.id} hover>
                        <TableCell data-label="Category" data-mobile="primary">
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box
                              sx={{
                                width: 36,
                                height: 36,
                                display: "grid",
                                placeItems: "center",
                                borderRadius: 2,
                                color: budget.color,
                                bgcolor: `${budget.color}18`,
                                border: 1,
                                borderColor: "divider"
                              }}
                            >
                              <CategoryIcon name={budget.icon} fontSize="small" />
                            </Box>
                            <Typography fontWeight={800}>{budget.category}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell data-label="Period">{formatMonth(budget.year, budget.month)}</TableCell>
                        <TableCell data-label="Budget" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
                          {formatCurrency(budget.amount)}
                        </TableCell>
                        <TableCell data-label="Utilization" sx={{ minWidth: 190 }}>
                          <Stack spacing={0.75}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(percentageUsed, 100)}
                              color={percentageUsed >= 100 ? "error" : percentageUsed >= 80 ? "warning" : "primary"}
                              sx={{ height: 8, borderRadius: 1 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {summary
                                ? `${formatCurrency(summary.actual)} used, ${formatPercent(percentageUsed)}`
                                : "No monthly data"}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell data-label="Recurring commitment">
                          {recurringByCategoryId.has(budget.categoryId) ? (
                            <Button
                              size="small"
                              variant="text"
                              onClick={() => navigate(`/recurring-transactions?categoryId=${budget.categoryId}`)}
                              sx={{ px: 0, minWidth: 0, justifyContent: "flex-start", textAlign: "left" }}
                            >
                              <Stack alignItems="flex-start">
                                <Typography variant="body2" fontWeight={850}>
                                  {formatCurrency(recurringByCategoryId.get(budget.categoryId)?.amount ?? 0)} / month
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {recurringByCategoryId.get(budget.categoryId)?.count ?? 0} active schedule(s)
                                </Typography>
                              </Stack>
                            </Button>
                          ) : (
                            <Typography variant="body2" color="text.secondary">None</Typography>
                          )}
                        </TableCell>
                        <TableCell data-label="Spending Status">
                          <Chip
                            size="small"
                            label={spendingStatus}
                            color={getSpendingStatusColor(spendingStatus)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell data-label="Actions" data-mobile="actions" align="right">
                          <Tooltip title="Duplicate budget">
                            <IconButton
                              aria-label={`Duplicate ${budget.category} budget`}
                              onClick={() => openDuplicate(budget)}
                            >
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit budget">
                            <IconButton
                              aria-label={`Edit ${budget.category} budget`}
                              onClick={() => openEdit(budget)}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete budget">
                            <IconButton
                              aria-label={`Delete ${budget.category} budget`}
                              color="error"
                              onClick={() => setDeletingBudget(budget)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
            <TablePagination
              component="div"
              count={budgets.length}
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

      <BudgetDialog
        open={dialogOpen}
        initialValue={dialogInitialValue}
        isEditing={Boolean(editingBudget)}
        categories={categoriesQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingBudget(null);
          setDialogInitialValue(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={Boolean(deletingBudget)}
        title="Delete Budget"
        description={`Delete ${deletingBudget?.category ?? "this budget"} budget?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingBudget(null)}
        onConfirm={() => {
          if (deletingBudget) {
            deleteMutation.mutate(deletingBudget.id);
          }
        }}
      />
    </>
  );
}