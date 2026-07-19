import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import AutoModeIcon from "@mui/icons-material/AutoMode";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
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
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { CategoryBudgetSummary } from "../components/CategoryBudgetSummary";
import { CategoryIcon } from "../components/CategoryIcon";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ContextualDialog } from "../components/ContextualDialog";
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
import type { AccountDto } from "../types/account";
import type { BudgetDto } from "../types/budget";
import type { CategoryDto } from "../types/category";
import type {
  CreateRecurringTransactionDto,
  RecurringTransactionDto,
  UpdateRecurringTransactionDto
} from "../types/recurringTransaction";
import { TransactionType } from "../types/transaction";
import { rowsPerPageOptions, transactionTypeOptions } from "../utils/constants";
import { formatCurrency, formatDate, getApiErrorMessage } from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const recurringSchema = z
  .object({
    type: z.coerce
      .number()
      .refine((value) => value === TransactionType.Income || value === TransactionType.Expense, {
        message: "Select a transaction type."
      }),
    accountId: z.coerce.number().min(1, "Account is required."),
    categoryId: z.coerce.number().min(1, "Category is required."),
    amount: z.coerce
      .number()
      .positive("Amount must be greater than zero.")
      .max(999999999),
    notes: z.string().max(500, "Notes must be 500 characters or fewer."),
    dayOfMonth: z.coerce.number().int().min(1).max(31),
    startDate: z.string().min(1, "Start date is required."),
    endDate: z.string(),
    isActive: z.boolean()
  })
  .refine(
    (value) =>
      !value.endDate ||
      dayjs(value.endDate).startOf("day").valueOf() >=
        dayjs(value.startDate).startOf("day").valueOf(),
    {
      path: ["endDate"],
      message: "End date cannot be earlier than start date."
    }
  );

type RecurringFormValues = z.infer<typeof recurringSchema>;

function toRecurringFormValues(recurring: RecurringTransactionDto): RecurringFormValues {
  return {
    type: recurring.type,
    accountId: recurring.accountId ?? 0,
    categoryId: recurring.categoryId,
    amount: recurring.amount,
    notes: recurring.notes ?? "",
    dayOfMonth: recurring.dayOfMonth,
    startDate: dayjs(recurring.startDate).format("YYYY-MM-DD"),
    endDate: recurring.endDate ? dayjs(recurring.endDate).format("YYYY-MM-DD") : "",
    isActive: recurring.isActive
  };
}

function toDuplicateFormValues(recurring: RecurringTransactionDto): RecurringFormValues {
  return {
    ...toRecurringFormValues(recurring),
    startDate: dayjs().format("YYYY-MM-DD"),
    endDate: "",
    isActive: true
  };
}

type RecurringDialogProps = {
  open: boolean;
  initialValue: RecurringFormValues | null;
  isEditing: boolean;
  accounts: AccountDto[];
  categories: CategoryDto[];
  budgets: BudgetDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: RecurringFormValues) => void;
};

function RecurringDialog({
  open,
  initialValue,
  isEditing,
  accounts,
  categories,
  budgets,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: RecurringDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty }
  } = useForm<RecurringFormValues>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: TransactionType.Expense,
      accountId: 0,
      categoryId: 0,
      amount: 0,
      notes: "",
      dayOfMonth: dayjs().date(),
      startDate: dayjs().format("YYYY-MM-DD"),
      endDate: "",
      isActive: true
    }
  });

  useEffect(() => {
    reset({
      type: initialValue?.type ?? TransactionType.Expense,
      accountId:
        initialValue?.accountId ??
        accounts.find((account) => account.isActive)?.id ??
        accounts[0]?.id ??
        0,
      categoryId: initialValue?.categoryId ?? categories[0]?.id ?? 0,
      amount: initialValue?.amount ?? 0,
      notes: initialValue?.notes ?? "",
      dayOfMonth: initialValue?.dayOfMonth ?? dayjs().date(),
      startDate: initialValue?.startDate ?? dayjs().format("YYYY-MM-DD"),
      endDate: initialValue?.endDate ?? "",
      isActive: initialValue?.isActive ?? true
    });
  }, [accounts, categories, initialValue, open, reset]);

  const selectedType = Number(watch("type")) as TransactionType;
  const selectedCategoryId = Number(watch("categoryId"));
  const selectedStartDate = watch("startDate");
  const enteredAmount = Number(watch("amount")) || 0;

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? "Edit Recurring Transaction" : "New Recurring Transaction"}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="recurring-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error && <Alert severity="error">{error}</Alert>}
          {accounts.length === 0 && <Alert severity="warning">Create an account first.</Alert>}
          {categories.length === 0 && <Alert severity="warning">Create a category first.</Alert>}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="recurring-type-label">Type</InputLabel>
                  <Select {...field} labelId="recurring-type-label" label="Type">
                    {transactionTypeOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
            <MonetaryField
              name="amount"
              control={control}
              label="Amount"
              allowNegative={false}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="accountId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="recurring-account-label">Account</InputLabel>
                  <Select {...field} labelId="recurring-account-label" label="Account">
                    {accounts.map((account) => (
                      <MenuItem key={account.id} value={account.id} disabled={!account.isActive}>
                        {account.name}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="recurring-category-label">Category</InputLabel>
                  <Select {...field} labelId="recurring-category-label" label="Category">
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
          </Stack>
          <CategoryBudgetSummary
            budgets={budgets}
            categoryId={selectedCategoryId}
            date={selectedStartDate}
            transactionType={selectedType}
            transactionAmount={enteredAmount}
            recurring
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="dayOfMonth"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Day of Month"
                  type="number"
                  inputProps={{ min: 1, max: 31 }}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="startDate"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Start Date"
                  type="date"
                  disabled={isEditing}
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="endDate"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="End Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
          </Stack>
          <Controller
            name="notes"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Notes"
                multiline
                minRows={3}
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />
          {isEditing && (
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(_, checked) => field.onChange(checked)}
                    />
                  }
                  label="Active"
                />
              )}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="recurring-form"
          variant="contained"
          disabled={
            isSubmitting ||
            accounts.length === 0 ||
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

export function RecurringTransactionsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFilterId = Number(searchParams.get("categoryId")) || null;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransactionDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] = useState<RecurringFormValues | null>(null);
  const [deletingRecurring, setDeletingRecurring] = useState<RecurringTransactionDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null);
  const [upcomingDays, setUpcomingDays] = useState(30);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("nextRunDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const recurringQuery = useQuery({
    queryKey: ["recurring-transactions"],
    queryFn: recurringTransactionService.getRecurringTransactions
  });
  const upcomingQuery = useQuery({
    queryKey: ["recurring-transactions", "upcoming", upcomingDays],
    queryFn: () => recurringTransactionService.getUpcoming(upcomingDays)
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });
  const budgetsQuery = useQuery({
    queryKey: ["budgets"],
    queryFn: budgetService.getBudgets,
    retry: false
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  const recurringRows = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (recurringQuery.data ?? []).filter((item) => {
      if (categoryFilterId && item.categoryId !== categoryFilterId) {
        return false;
      }

      if (!searchValue) {
        return true;
      }

      return [
        item.category,
        item.account,
        item.notes,
        item.type === TransactionType.Income ? "income" : "expense",
        item.isActive ? "active" : "inactive"
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      nextRunDate: (item) => dayjs(item.nextRunDate).valueOf(),
      category: (item) => item.category,
      account: (item) => item.account,
      type: (item) => item.type,
      amount: (item) => item.amount,
      dayOfMonth: (item) => item.dayOfMonth,
      isActive: (item) => item.isActive
    });
  }, [categoryFilterId, recurringQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(
    () => getPageRows(recurringRows, page, rowsPerPage),
    [page, recurringRows, rowsPerPage]
  );

  const currentBudgetByCategoryId = useMemo(() => {
    const year = dayjs().year();
    const month = dayjs().month() + 1;
    return new Map(
      (budgetsQuery.data ?? [])
        .filter((budget) => budget.year === year && budget.month === month)
        .map((budget) => [budget.categoryId, budget])
    );
  }, [budgetsQuery.data]);

  const invalidateRecurringSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] });
    await queryClient.invalidateQueries({ queryKey: ["transactions"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["reports"] });
    await queryClient.invalidateQueries({ queryKey: ["accounts"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: RecurringFormValues) => {
      if (editingRecurring) {
        const payload: UpdateRecurringTransactionDto = {
          type: values.type as TransactionType,
          accountId: values.accountId,
          categoryId: values.categoryId,
          amount: values.amount,
          notes: values.notes,
          dayOfMonth: values.dayOfMonth,
          endDate: values.endDate || null,
          isActive: values.isActive
        };

        return recurringTransactionService.updateRecurringTransaction(
          editingRecurring.id,
          payload
        );
      }

      const payload: CreateRecurringTransactionDto = {
        type: values.type as TransactionType,
        accountId: values.accountId,
        categoryId: values.categoryId,
        amount: values.amount,
        notes: values.notes,
        dayOfMonth: values.dayOfMonth,
        startDate: values.startDate,
        endDate: values.endDate || null
      };

      return recurringTransactionService.createRecurringTransaction(payload);
    },
    onSuccess: async () => {
      await invalidateRecurringSurfaces();
      setDialogOpen(false);
      setEditingRecurring(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => recurringTransactionService.deleteRecurringTransaction(id),
    onSuccess: async () => {
      await invalidateRecurringSurfaces();
      setDeletingRecurring(null);
    }
  });

  const generateMutation = useMutation({
    mutationFn: () => recurringTransactionService.generateDue(),
    onSuccess: async (result) => {
      await invalidateRecurringSurfaces();
      setGeneratedMessage(
        `Generated ${result.generatedCount} transaction${result.generatedCount === 1 ? "" : "s"}.`
      );
    },
    onError: (error) => setGeneratedMessage(getApiErrorMessage(error))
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
    void recurringQuery.refetch();
    void upcomingQuery.refetch();
    void accountsQuery.refetch();
    void categoriesQuery.refetch();
    void budgetsQuery.refetch();
  };

  const openCreate = () => {
    setEditingRecurring(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (recurring: RecurringTransactionDto) => {
    setEditingRecurring(recurring);
    setDialogInitialValue(toRecurringFormValues(recurring));
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (recurring: RecurringTransactionDto) => {
    setEditingRecurring(null);
    setDialogInitialValue(toDuplicateFormValues(recurring));
    setFormError(null);
    setDialogOpen(true);
  };

  const loading =
    recurringQuery.isLoading ||
    upcomingQuery.isLoading ||
    accountsQuery.isLoading ||
    categoriesQuery.isLoading ||
    budgetsQuery.isLoading;
  const error =
    recurringQuery.error ||
    upcomingQuery.error ||
    accountsQuery.error ||
    categoriesQuery.error;

  if (loading) {
    return <LoadingState label="Loading recurring transactions" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  return (
    <>
      <PageHeader
        title="Recurring Transactions"
        eyebrow="Scheduled income and expenses"
        action={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              variant="outlined"
              startIcon={<AutoModeIcon />}
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              {generateMutation.isPending ? "Generating" : "Generate Due"}
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
              New Schedule
            </Button>
          </Stack>
        }
      />

      {categoryFilterId && (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                searchParams.delete("categoryId");
                setSearchParams(searchParams, { replace: true });
              }}
            >
              Clear filter
            </Button>
          }
        >
          Showing recurring schedules for the selected budget category.
        </Alert>
      )}

      {generatedMessage && (
        <Alert
          severity={generateMutation.isError ? "error" : "success"}
          onClose={() => setGeneratedMessage(null)}
          sx={{ mb: 2 }}
        >
          {generatedMessage}
        </Alert>
      )}

      {(deleteMutation.error || generateMutation.error) && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">
            {getApiErrorMessage(deleteMutation.error || generateMutation.error)}
          </Alert>
        </Box>
      )}

      <SectionCard
        title={`${recurringRows.length} Schedules`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={
              recurringQuery.isFetching ||
              upcomingQuery.isFetching ||
              accountsQuery.isFetching ||
              categoriesQuery.isFetching ||
              budgetsQuery.isFetching
            }
          />
        }
      >
        {recurringRows.length === 0 ? (
          <EmptyState
            title="No recurring transactions found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Schedule
              </Button>
            }
          />
        ) : (
          <>
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="nextRunDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Next Run
                    </SortableTableCell>
                    <SortableTableCell sortKey="category" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Category
                    </SortableTableCell>
                    <SortableTableCell sortKey="account" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Account
                    </SortableTableCell>
                    <SortableTableCell sortKey="type" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Type
                    </SortableTableCell>
                    <SortableTableCell sortKey="dayOfMonth" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Day
                    </SortableTableCell>
                    <SortableTableCell sortKey="amount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Amount
                    </SortableTableCell>
                    <TableCell>Current budget</TableCell>
                    <SortableTableCell sortKey="isActive" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Status
                    </SortableTableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell data-label="Next Run">{formatDate(item.nextRunDate)}</TableCell>
                      <TableCell data-label="Category" data-mobile="primary">
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Box
                            sx={{
                              width: 34,
                              height: 34,
                              display: "grid",
                              placeItems: "center",
                              borderRadius: 1.75,
                              color: item.color,
                              bgcolor: `${item.color}18`
                            }}
                          >
                            <CategoryIcon name={item.icon} fontSize="small" />
                          </Box>
                          <Typography fontWeight={800}>{item.category}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Account">{item.account}</TableCell>
                      <TableCell data-label="Type" data-mobile="hide">
                        <Chip
                          size="small"
                          label={item.type === TransactionType.Income ? "Income" : "Expense"}
                          color={item.type === TransactionType.Income ? "success" : "error"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell data-label="Day">{item.dayOfMonth}</TableCell>
                      <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(item.amount)}
                      </TableCell>
                      <TableCell data-label="Current budget">
                        {currentBudgetByCategoryId.has(item.categoryId) ? (
                          <Button
                            size="small"
                            onClick={() => navigate(`/budgets/${currentBudgetByCategoryId.get(item.categoryId)?.id}`)}
                            sx={{ px: 0, minWidth: 0, fontWeight: 850 }}
                          >
                            {formatCurrency(currentBudgetByCategoryId.get(item.categoryId)?.amount ?? 0)}
                          </Button>
                        ) : item.type === TransactionType.Expense ? (
                          <Button
                            size="small"
                            color="warning"
                            onClick={() => navigate("/budgets")}
                            sx={{ px: 0, minWidth: 0 }}
                          >
                            Add budget
                          </Button>
                        ) : (
                          <Typography variant="body2" color="text.secondary">Not applicable</Typography>
                        )}
                      </TableCell>
                      <TableCell data-label="Status">
                        <Chip
                          size="small"
                          label={item.isActive ? "Active" : "Inactive"}
                          color={item.isActive ? "success" : "default"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell data-label="Actions" data-mobile="actions" align="right">
                        <Tooltip title="Duplicate schedule">
                          <IconButton
                            aria-label={`Duplicate schedule ${item.id}`}
                            onClick={() => openDuplicate(item)}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit schedule">
                          <IconButton aria-label={`Edit schedule ${item.id}`} onClick={() => openEdit(item)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete schedule">
                          <IconButton
                            aria-label={`Delete schedule ${item.id}`}
                            color="error"
                            onClick={() => setDeletingRecurring(item)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <TablePagination
              component="div"
              count={recurringRows.length}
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

      <Box sx={{ mt: 2 }}>
        <SectionCard
          title="Upcoming"
          action={
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <TextField
                label="Days"
                type="number"
                size="small"
                value={upcomingDays}
                inputProps={{ min: 1, max: 365 }}
                onChange={(event) => {
                  const nextValue = Number(event.target.value);
                  setUpcomingDays(Math.min(Math.max(nextValue || 1, 1), 365));
                }}
                sx={{ width: { sm: 120 } }}
              />
              <Button variant="outlined" onClick={() => void upcomingQuery.refetch()}>
                Refresh
              </Button>
            </Stack>
          }
        >
          {(upcomingQuery.data ?? []).length === 0 ? (
            <EmptyState title="No upcoming scheduled items" />
          ) : (
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table size="small" className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <TableCell>Due Date</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Account</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(upcomingQuery.data ?? []).map((item) => (
                    <TableRow key={item.id} hover>
                      <TableCell data-label="Due date">{formatDate(item.nextRunDate)}</TableCell>
                      <TableCell data-label="Category" data-mobile="primary"><Typography fontWeight={850}>{item.category}</Typography></TableCell>
                      <TableCell data-label="Account">{item.account}</TableCell>
                      <TableCell data-label="Status">
                        <Chip
                          size="small"
                          label={
                            item.isOverdue
                              ? "Overdue"
                              : item.isDueToday
                                ? "Today"
                                : `${item.daysUntilDue} days`
                          }
                          color={item.isOverdue ? "error" : item.isDueToday ? "warning" : "default"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 800 }}>
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </SectionCard>
      </Box>

      <RecurringDialog
        open={dialogOpen}
        initialValue={dialogInitialValue}
        isEditing={Boolean(editingRecurring)}
        accounts={accountsQuery.data ?? []}
        categories={categoriesQuery.data ?? []}
        budgets={budgetsQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingRecurring(null);
          setDialogInitialValue(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={Boolean(deletingRecurring)}
        title="Delete Schedule"
        description={`Delete recurring transaction ${deletingRecurring?.id ?? ""}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingRecurring(null)}
        onConfirm={() => {
          if (deletingRecurring) {
            deleteMutation.mutate(deletingRecurring.id);
          }
        }}
      />
    </>
  );
}
