import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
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
import { ConfirmDialog } from "../components/ConfirmDialog";
import { MetricCard } from "../components/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { budgetService } from "../services/budgetService";
import { categoryService } from "../services/categoryService";
import type { BudgetDto } from "../types/budget";
import type { CategoryDto } from "../types/category";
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
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const budgetSchema = z.object({
  categoryId: z.coerce.number().min(1, "Category is required."),
  year: z.coerce.number().int().min(2000).max(9999),
  month: z.coerce.number().int().min(1).max(12),
  amount: z.coerce.number().positive("Amount must be greater than zero.").max(999999999)
});

type BudgetFormValues = z.infer<typeof budgetSchema>;

type BudgetDialogProps = {
  open: boolean;
  initialValue: BudgetDto | null;
  categories: CategoryDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: BudgetFormValues) => void;
};

function BudgetDialog({
  open,
  initialValue,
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
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialValue ? "Edit Budget" : "New Budget"}</DialogTitle>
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
                  disabled={Boolean(initialValue) || categories.length === 0}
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
                  disabled={Boolean(initialValue)}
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
                    disabled={Boolean(initialValue)}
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
          <Controller
            name="amount"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Amount"
                type="number"
                inputProps={{ min: 0.01, step: 0.01 }}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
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
          disabled={isSubmitting || categories.length === 0 || (Boolean(initialValue) && !isDirty)}
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function getAlertColor(alertLevel: string) {
  if (alertLevel === "Over Budget") {
    return "error";
  }

  if (alertLevel === "Warning") {
    return "warning";
  }

  return "success";
}

export function BudgetsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDto | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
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

  const summaryByBudgetId = useMemo(
    () => new Map((summaryQuery.data ?? []).map((summary) => [summary.budgetId, summary])),
    [summaryQuery.data]
  );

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
  const totalBudget = monthlySummary.reduce((sum, item) => sum + item.budget, 0);
  const totalActual = monthlySummary.reduce((sum, item) => sum + item.actual, 0);
  const totalRemaining = totalBudget - totalActual;
  const totalUsedPercentage = totalBudget <= 0 ? 0 : (totalActual / totalBudget) * 100;

  const invalidateBudgetSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["budgets"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: BudgetFormValues) => {
      if (editingBudget) {
        return budgetService.updateBudget(editingBudget.id, { amount: values.amount });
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
    void summaryQuery.refetch();
    void alertsQuery.refetch();
    void budgetVsActualQuery.refetch();
  };

  const openCreate = () => {
    setEditingBudget(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (budget: BudgetDto) => {
    setEditingBudget(budget);
    setFormError(null);
    setDialogOpen(true);
  };

  const loading =
    budgetsQuery.isLoading ||
    categoriesQuery.isLoading ||
    summaryQuery.isLoading ||
    alertsQuery.isLoading ||
    budgetVsActualQuery.isLoading;
  const error =
    budgetsQuery.error ||
    categoriesQuery.error ||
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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2
        }}
      >
        <MetricCard title="Budgeted" value={formatCurrency(totalBudget)} />
        <MetricCard title="Actual" value={formatCurrency(totalActual)} tone="warning" />
        <MetricCard
          title="Remaining"
          value={formatCurrency(totalRemaining)}
          tone={totalRemaining >= 0 ? "success" : "error"}
        />
        <MetricCard title="Used" value={formatPercent(totalUsedPercentage)} />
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
            <Box sx={{ overflowX: "auto" }}>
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
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((budget) => {
                    const summary = summaryByBudgetId.get(budget.id);
                    const percentageUsed = summary?.percentageUsed ?? 0;
                    const status = summary
                      ? summary.isOverBudget
                        ? "Over Budget"
                        : percentageUsed >= 80
                          ? "Warning"
                          : "Safe"
                      : "-";

                    return (
                      <TableRow key={budget.id} hover>
                        <TableCell data-label="Category">
                          <Stack direction="row" spacing={1.25} alignItems="center">
                            <Box
                              sx={{
                                width: 16,
                                height: 16,
                                borderRadius: 0.75,
                                bgcolor: budget.color,
                                border: 1,
                                borderColor: "divider"
                              }}
                            />
                            <Typography fontWeight={800}>{budget.category}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell data-label="Period">{formatMonth(budget.year, budget.month)}</TableCell>
                        <TableCell data-label="Budget" align="right" sx={{ fontWeight: 900 }}>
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
                        <TableCell data-label="Status">
                          <Chip
                            size="small"
                            label={status}
                            color={getAlertColor(status)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell data-label="Actions" align="right">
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
        initialValue={editingBudget}
        categories={categoriesQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingBudget(null);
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
