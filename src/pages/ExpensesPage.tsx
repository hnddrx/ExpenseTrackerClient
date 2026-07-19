import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Snackbar from "@mui/material/Snackbar";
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
import dayjs from "dayjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { CategoryBudgetSummary } from "../components/CategoryBudgetSummary";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ContextualDialog } from "../components/ContextualDialog";
import { MonetaryField } from "../components/MonetaryField";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SetupJourney } from "../components/SetupJourney";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { accountService } from "../services/accountService";
import { budgetService } from "../services/budgetService";
import { categoryService } from "../services/categoryService";
import { transactionService } from "../services/transactionService";
import type { AccountDto } from "../types/account";
import type { BudgetDto } from "../types/budget";
import type { CategoryDto } from "../types/category";
import {
  TransactionType,
  type CreateTransactionDto,
  type TransactionDto
} from "../types/transaction";
import { rowsPerPageOptions, transactionTypeOptions } from "../utils/constants";
import { formatCurrency, formatDate, getApiErrorMessage } from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const transactionSchema = z.object({
  type: z.coerce
    .number()
    .refine((value) => value === TransactionType.Income || value === TransactionType.Expense, {
      message: "Select a transaction type."
    }),
  categoryId: z.coerce.number().min(1, "Category is required."),
  accountId: z.coerce.number().min(1, "Account is required."),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than zero.")
    .max(999999999),
  notes: z.string().max(500, "Notes must be 500 characters or fewer."),
  date: z.string().min(1, "Date is required.")
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

type TransactionDialogMode = "create" | "view" | "edit";
type TransactionGroupBy = "none" | "category" | "account" | "type" | "month";

const transactionGroupOptions = [
  { value: "category", label: "Category" },
  { value: "account", label: "Account" },
  { value: "type", label: "Type" },
  { value: "month", label: "Month" }
];

function toTransactionFormValues(
  transaction: TransactionDto,
  categories: CategoryDto[],
  accounts: AccountDto[]
): CreateTransactionDto {
  return {
    type: transaction.type,
    categoryId:
      categories.find((category) => category.name === transaction.category)?.id ??
      categories[0]?.id ??
      0,
    accountId:
      transaction.accountId ??
      accounts.find((account) => account.isActive)?.id ??
      accounts[0]?.id ??
      0,
    amount: transaction.amount,
    notes: transaction.notes ?? "",
    date: dayjs(transaction.date).format("YYYY-MM-DD")
  };
}

function toDuplicateFormValues(
  transaction: TransactionDto,
  categories: CategoryDto[],
  accounts: AccountDto[]
): CreateTransactionDto {
  return {
    ...toTransactionFormValues(transaction, categories, accounts),
    date: dayjs().format("YYYY-MM-DD")
  };
}

type TransactionDialogProps = {
  open: boolean;
  mode: TransactionDialogMode;
  initialValue: CreateTransactionDto | null;
  originalTransaction: TransactionDto | null;
  categories: CategoryDto[];
  accounts: AccountDto[];
  budgets: BudgetDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onEdit: () => void;
  onSubmit: (values: CreateTransactionDto) => void;
};

function TransactionDialog({
  open,
  mode,
  initialValue,
  originalTransaction,
  categories,
  accounts,
  budgets,
  isSubmitting,
  error,
  onClose,
  onEdit,
  onSubmit
}: TransactionDialogProps) {
  const isReadOnly = mode === "view";
  const isEditing = mode === "edit";
  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty }
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: TransactionType.Expense,
      categoryId: 0,
      accountId: 0,
      amount: 0,
      notes: "",
      date: dayjs().format("YYYY-MM-DD")
    }
  });

  useEffect(() => {
    reset({
      type: initialValue?.type ?? TransactionType.Expense,
      categoryId: initialValue?.categoryId ?? categories[0]?.id ?? 0,
      accountId:
        initialValue?.accountId ??
        accounts.find((account) => account.isActive)?.id ??
        accounts[0]?.id ??
        0,
      amount: initialValue?.amount ?? 0,
      notes: initialValue?.notes ?? "",
      date: initialValue?.date ?? dayjs().format("YYYY-MM-DD")
    });
  }, [accounts, categories, initialValue, open, reset]);

  const [balanceToastOpen, setBalanceToastOpen] = useState(false);
  const wasOverBalanceRef = useRef(false);
  const selectedType = Number(watch("type")) as TransactionType;
  const selectedCategoryId = Number(watch("categoryId"));
  const selectedAccountId = Number(watch("accountId"));
  const selectedDate = watch("date");
  const enteredAmount = Number(watch("amount")) || 0;

  const selectedAccount = useMemo(
    () => accounts.find((account) => account.id === selectedAccountId) ?? null,
    [accounts, selectedAccountId]
  );

  const availableExpenseBalance = useMemo(() => {
    if (!selectedAccount) {
      return 0;
    }

    let availableBalance = Number(selectedAccount.currentBalance) || 0;

    // When editing a transaction on the same account, first reverse the
    // original transaction before validating the replacement amount.
    if (isEditing && originalTransaction) {
      const originalAccountId =
        originalTransaction.accountId ??
        accounts.find((account) => account.name === originalTransaction.account)?.id;

      if (originalAccountId === selectedAccount.id) {
        if (originalTransaction.type === TransactionType.Expense) {
          availableBalance += originalTransaction.amount;
        } else if (originalTransaction.type === TransactionType.Income) {
          availableBalance -= originalTransaction.amount;
        }
      }
    }

    return Math.max(availableBalance, 0);
  }, [accounts, isEditing, originalTransaction, selectedAccount]);

  const amountExceedsAccountBalance =
    !isReadOnly &&
    selectedType === TransactionType.Expense &&
    Boolean(selectedAccount) &&
    enteredAmount > availableExpenseBalance + 0.005;

  useEffect(() => {
    if (!open) {
      setBalanceToastOpen(false);
      wasOverBalanceRef.current = false;
      return;
    }

    if (amountExceedsAccountBalance && !wasOverBalanceRef.current) {
      setBalanceToastOpen(true);
    }

    wasOverBalanceRef.current = amountExceedsAccountBalance;
  }, [amountExceedsAccountBalance, open]);

  const submit = handleSubmit((values) => {
    if (isReadOnly) {
      return;
    }

    if (
      values.type === TransactionType.Expense &&
      values.amount > availableExpenseBalance + 0.005
    ) {
      setBalanceToastOpen(true);
      return;
    }

    onSubmit({
      type: values.type as TransactionType,
      categoryId: values.categoryId,
      accountId: values.accountId,
      amount: values.amount,
      notes: values.notes ?? "",
      date: values.date
    });
  });

  return (
    <>
      <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isReadOnly
          ? "Transaction Details"
          : isEditing
            ? "Edit Transaction"
            : "New Transaction"}
      </DialogTitle>
      <DialogContent>
        <Stack component="form" id="transaction-form" spacing={2.25} sx={{ pt: 1 }} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
          {isReadOnly && (
            <Alert severity="info">
              This transaction is view-only. Select Edit Transaction before making changes.
            </Alert>
          )}
          {categories.length === 0 && (
            <Alert severity="warning">Create a category before adding transactions.</Alert>
          )}
          {accounts.length === 0 && (
            <Alert severity="warning">Create an account before adding transactions.</Alert>
          )}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="transaction-type-label">Type</InputLabel>
                  <Select
                    {...field}
                    labelId="transaction-type-label"
                    label="Type"
                    disabled={isReadOnly}
                  >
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
            <Controller
              name="date"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  disabled={isReadOnly}
                  fullWidth
                />
              )}
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="categoryId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="transaction-category-label">Category</InputLabel>
                  <Select
                    {...field}
                    labelId="transaction-category-label"
                    label="Category"
                    disabled={isReadOnly || categories.length === 0}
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
            <Controller
              name="accountId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="transaction-account-label">Account</InputLabel>
                  <Select
                    {...field}
                    labelId="transaction-account-label"
                    label="Account"
                    disabled={isReadOnly || accounts.length === 0}
                  >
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
          </Stack>
          <CategoryBudgetSummary
            budgets={budgets}
            categoryId={selectedCategoryId}
            date={selectedDate}
            transactionType={selectedType}
            transactionAmount={enteredAmount}
          />
          <Box>
            <MonetaryField
              name="amount"
              control={control}
              label="Amount"
              allowNegative={false}
              disabled={isReadOnly}
              fullWidth
            />
          
            {!isReadOnly && selectedType === TransactionType.Expense && selectedAccount && (
              <FormHelperText
                error={amountExceedsAccountBalance}
                sx={{ mx: 1.75, mt: 0.75 }}
              >
                {amountExceedsAccountBalance
                  ? `Amount exceeds the ${formatCurrency(availableExpenseBalance)} available balance of ${selectedAccount.name}.`
                  : `Available balance: ${formatCurrency(availableExpenseBalance)}`}
              </FormHelperText>
            )}
          </Box>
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
                disabled={isReadOnly}
                fullWidth
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        {isReadOnly ? (
          <>
            <Button onClick={onClose}>Close</Button>
            <Button variant="contained" startIcon={<EditIcon />} onClick={onEdit}>
              Edit Transaction
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="transaction-form"
              variant="contained"
              disabled={
                isSubmitting ||
                categories.length === 0 ||
                accounts.length === 0 ||
                amountExceedsAccountBalance ||
                (isEditing && !isDirty)
              }
            >
              {isSubmitting ? "Saving" : "Save"}
            </Button>
          </>
        )}
      </DialogActions>
    </ContextualDialog>

      <Snackbar
        open={balanceToastOpen}
        autoHideDuration={5000}
        onClose={(_, reason) => {
          if (reason !== "clickaway") {
            setBalanceToastOpen(false);
          }
        }}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          severity="error"
          variant="filled"
          onClose={() => setBalanceToastOpen(false)}
          sx={{ width: "100%" }}
        >
          {selectedAccount
            ? `Expense amount cannot exceed the ${formatCurrency(availableExpenseBalance)} available balance of ${selectedAccount.name}.`
            : "Expense amount cannot exceed the selected account balance."}
        </Alert>
      </Snackbar>
    </>
  );
}

export function ExpensesPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<TransactionDialogMode>("create");
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] = useState<CreateTransactionDto | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<TransactionDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [groupBy, setGroupBy] = useState<TransactionGroupBy>("none");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("date");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const transactionsQuery = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionService.getTransactions
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const budgetsQuery = useQuery({
    queryKey: ["budgets"],
    queryFn: budgetService.getBudgets,
    retry: false
  });
  const activeAccountCount = (accountsQuery.data ?? []).filter((account) => account.isActive).length;
  const categoryCount = categoriesQuery.data?.length ?? 0;
  const hasAccounts = activeAccountCount > 0;
  const hasCategories = categoryCount > 0;
  const canCreateTransaction = hasAccounts && hasCategories;
  const createActionLabel = !hasAccounts
    ? "Create Account First"
    : !hasCategories
      ? "Create Categories First"
      : "New Transaction";

  useEffect(() => {
    setPage(0);
  }, [groupBy, search, typeFilter]);

  const transactions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (transactionsQuery.data ?? []).filter((transaction) => {
      const matchesType = typeFilter === "all" || transaction.type === typeFilter;
      const matchesSearch =
        searchValue.length === 0 ||
        [
          transaction.category,
          transaction.account,
          transaction.notes,
          transaction.type === TransactionType.Income ? "income" : "expense",
          formatDate(transaction.date)
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchValue);

      return matchesType && matchesSearch;
    });

    return sortRows(filtered, sortKey, sortDirection, {
      date: (transaction) => dayjs(transaction.date).valueOf(),
      category: (transaction) => transaction.category,
      account: (transaction) => transaction.account,
      type: (transaction) => transaction.type,
      amount: (transaction) => transaction.amount
    });
  }, [search, sortDirection, sortKey, transactionsQuery.data, typeFilter]);

  const pageRows = useMemo(
    () => getPageRows(transactions, page, rowsPerPage),
    [page, rowsPerPage, transactions]
  );

  const groupedTransactions = useMemo(() => {
    if (groupBy === "none") {
      return [];
    }

    const groups = new Map<string, TransactionDto[]>();

    transactions.forEach((transaction) => {
      const groupLabel =
        groupBy === "category"
          ? transaction.category || "Uncategorized"
          : groupBy === "account"
            ? transaction.account || "No account"
            : groupBy === "type"
              ? transaction.type === TransactionType.Income
                ? "Income"
                : "Expense"
              : dayjs(transaction.date).format("MMMM YYYY");

      groups.set(groupLabel, [...(groups.get(groupLabel) ?? []), transaction]);
    });

    return Array.from(groups, ([label, rows]) => ({
      label,
      rows,
      total: rows.reduce((sum, transaction) => sum + transaction.amount, 0)
    }));
  }, [groupBy, transactions]);

  const invalidateTransactionSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["transactions"] });
    await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    await queryClient.invalidateQueries({ queryKey: ["reports"] });
    await queryClient.invalidateQueries({ queryKey: ["budgets"] });
    await queryClient.invalidateQueries({ queryKey: ["accounts"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: CreateTransactionDto) => {
      if (editingTransaction) {
        return transactionService.updateTransaction(editingTransaction.id, values);
      }

      return transactionService.createTransaction(values);
    },
    onSuccess: async () => {
      await invalidateTransactionSurfaces();
      setDialogOpen(false);
      setDialogMode("create");
      setEditingTransaction(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => transactionService.deleteTransaction(id),
    onSuccess: async () => {
      await invalidateTransactionSurfaces();
      setDeletingTransaction(null);
    }
  });

  const openCreate = () => {
    if (!hasAccounts) {
      navigate("/accounts");
      return;
    }

    if (!hasCategories) {
      navigate("/categories");
      return;
    }

    setEditingTransaction(null);
    setDialogMode("create");
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openView = (transaction: TransactionDto) => {
    setEditingTransaction(transaction);
    setDialogMode("view");
    setDialogInitialValue(
      toTransactionFormValues(
        transaction,
        categoriesQuery.data ?? [],
        accountsQuery.data ?? []
      )
    );
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (transaction: TransactionDto) => {
    setEditingTransaction(transaction);
    setDialogMode("edit");
    setDialogInitialValue(
      toTransactionFormValues(
        transaction,
        categoriesQuery.data ?? [],
        accountsQuery.data ?? []
      )
    );
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (transaction: TransactionDto) => {
    setEditingTransaction(null);
    setDialogMode("create");
    setDialogInitialValue(
      toDuplicateFormValues(
        transaction,
        categoriesQuery.data ?? [],
        accountsQuery.data ?? []
      )
    );
    setFormError(null);
    setDialogOpen(true);
  };

  useEffect(() => {
    if (
      searchParams.get("new") !== "1" ||
      accountsQuery.isLoading ||
      categoriesQuery.isLoading
    ) {
      return;
    }

    setSearchParams({}, { replace: true });

    if (!hasAccounts) {
      navigate("/accounts", { replace: true });
      return;
    }

    if (!hasCategories) {
      navigate("/categories", { replace: true });
      return;
    }

    setEditingTransaction(null);
    setDialogMode("create");
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  }, [
    accountsQuery.isLoading,
    categoriesQuery.isLoading,
    hasAccounts,
    hasCategories,
    navigate,
    searchParams,
    setSearchParams
  ]);

  useEffect(() => {
    const value = searchParams.get("transactionId");

    if (
      !value ||
      !transactionsQuery.data ||
      !categoriesQuery.data ||
      !accountsQuery.data
    ) {
      return;
    }

    const transactionId = Number(value);
    const transaction = transactionsQuery.data.find((item) => item.id === transactionId);

    if (transaction) {
      setEditingTransaction(transaction);
      setDialogMode("view");
      setDialogInitialValue(
        toTransactionFormValues(
          transaction,
          categoriesQuery.data,
          accountsQuery.data
        )
      );
      setFormError(null);
      setDialogOpen(true);
      setDeepLinkError(null);
    } else {
      setDeepLinkError(`Transaction #${value} was not found or is no longer available.`);
    }

    setSearchParams({}, { replace: true });
  }, [
    accountsQuery.data,
    categoriesQuery.data,
    searchParams,
    setSearchParams,
    transactionsQuery.data
  ]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  };

  const refresh = () => {
    void transactionsQuery.refetch();
    void categoriesQuery.refetch();
    void accountsQuery.refetch();
    void budgetsQuery.refetch();
  };

  const renderTransactionRow = (transaction: TransactionDto) => (
    <TableRow key={transaction.id} hover>
      <TableCell data-label="Date">{formatDate(transaction.date)}</TableCell>
      <TableCell data-label="Category" data-mobile="primary">
        <Typography fontWeight={850}>{transaction.category}</Typography>
      </TableCell>
      <TableCell data-label="Account">{transaction.account || "-"}</TableCell>
      <TableCell data-label="Type" data-mobile="hide">
        <Chip
          size="small"
          label={transaction.type === TransactionType.Income ? "Income" : "Expense"}
          color={transaction.type === TransactionType.Income ? "success" : "error"}
          variant="outlined"
        />
      </TableCell>
      <TableCell
        data-label="Notes"
        data-mobile={transaction.notes ? undefined : "hide"}
        sx={{ maxWidth: 260 }}
      >
        <Typography className="mobile-wrap-text" variant="body2" color="text.secondary" noWrap>
          {transaction.notes || "No notes"}
        </Typography>
      </TableCell>
      <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
        {formatCurrency(transaction.amount)}
      </TableCell>
      <TableCell data-label="Actions" data-mobile="actions" align="right">
        <Box
          sx={{
            display: { xs: "grid", md: "none" },
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 1,
            width: "100%"
          }}
        >
          <Button
            size="small"
            variant="outlined"
            startIcon={<VisibilityRoundedIcon fontSize="small" />}
            onClick={() => openView(transaction)}
          >
            View
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<EditIcon fontSize="small" />}
            onClick={() => openEdit(transaction)}
          >
            Edit
          </Button>
          <Button
            size="small"
            variant="text"
            startIcon={<ContentCopyIcon fontSize="small" />}
            onClick={() => openDuplicate(transaction)}
          >
            Duplicate
          </Button>
          <Button
            size="small"
            color="error"
            variant="text"
            startIcon={<DeleteIcon fontSize="small" />}
            onClick={() => setDeletingTransaction(transaction)}
          >
            Delete
          </Button>
        </Box>

        <Stack
          direction="row"
          spacing={0.25}
          justifyContent="flex-end"
          sx={{ display: { xs: "none", md: "flex" } }}
        >
          <Tooltip title="View transaction">
            <IconButton
              aria-label={`View transaction ${transaction.id}`}
              onClick={() => openView(transaction)}
            >
              <VisibilityRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Duplicate transaction">
            <IconButton
              aria-label={`Duplicate transaction ${transaction.id}`}
              onClick={() => openDuplicate(transaction)}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit transaction">
            <IconButton
              aria-label={`Edit transaction ${transaction.id}`}
              onClick={() => openEdit(transaction)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete transaction">
            <IconButton
              aria-label={`Delete transaction ${transaction.id}`}
              color="error"
              onClick={() => setDeletingTransaction(transaction)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  );

  if (
    transactionsQuery.isLoading ||
    categoriesQuery.isLoading ||
    accountsQuery.isLoading ||
    budgetsQuery.isLoading
  ) {
    return <LoadingState label="Loading transactions" />;
  }

  if (
    transactionsQuery.error ||
    categoriesQuery.error ||
    accountsQuery.error ||
    budgetsQuery.error
  ) {
    return (
      <ErrorState
        error={
          transactionsQuery.error ||
          categoriesQuery.error ||
          accountsQuery.error ||
          budgetsQuery.error
        }
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Transactions"
        eyebrow="Income and expenses"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            {createActionLabel}
          </Button>
        }
      />

      {!canCreateTransaction && (
        <SetupJourney
          accountCount={activeAccountCount}
          categoryCount={categoryCount}
          transactionCount={transactionsQuery.data?.length ?? 0}
          compact
        />
      )}

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
        </Box>
      )}

      {deepLinkError && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="warning" onClose={() => setDeepLinkError(null)}>
            {deepLinkError}
          </Alert>
        </Box>
      )}

      <SectionCard
        title={`${transactions.length} Transactions`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={
              transactionsQuery.isFetching ||
              categoriesQuery.isFetching ||
              accountsQuery.isFetching ||
              budgetsQuery.isFetching
            }
            filterOptions={transactionTypeOptions.map((option) => ({
              value: String(option.value),
              label: option.label,
              active: typeFilter === option.value
            }))}
            onFilterToggle={(value) => {
              const selectedType = Number(value) as TransactionType;
              setTypeFilter((current) => current === selectedType ? "all" : selectedType);
            }}
            groupByOptions={transactionGroupOptions}
            groupBy={groupBy}
            onGroupByChange={(value) => setGroupBy(value as TransactionGroupBy)}
          />
        }
      >
        {transactions.length === 0 ? (
          <EmptyState
            title={
              canCreateTransaction
                ? "No transactions found"
                : "Complete account and category setup before adding transactions"
            }
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                {createActionLabel}
              </Button>
            }
          />
        ) : (
          <>
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell
                      sortKey="date"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    >
                      Date
                    </SortableTableCell>
                    <SortableTableCell
                      sortKey="category"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    >
                      Category
                    </SortableTableCell>
                    <SortableTableCell
                      sortKey="account"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    >
                      Account
                    </SortableTableCell>
                    <SortableTableCell
                      sortKey="type"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                    >
                      Type
                    </SortableTableCell>
                    <TableCell>Notes</TableCell>
                    <SortableTableCell
                      sortKey="amount"
                      activeKey={sortKey}
                      direction={sortDirection}
                      onSort={handleSort}
                      align="right"
                    >
                      Amount
                    </SortableTableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {groupBy === "none"
                    ? pageRows.map(renderTransactionRow)
                    : groupedTransactions.map((group) => (
                        <Fragment key={group.label}>
                          <TableRow className="table-group-row">
                            <TableCell colSpan={7}>
                              <Stack
                                direction={{ xs: "column", sm: "row" }}
                                alignItems={{ sm: "center" }}
                                justifyContent="space-between"
                                gap={0.5}
                              >
                                <Typography fontWeight={900}>{group.label}</Typography>
                                <Typography variant="body2" color="text.secondary" fontWeight={750}>
                                  {group.rows.length} record{group.rows.length === 1 ? "" : "s"} · {formatCurrency(group.total)}
                                </Typography>
                              </Stack>
                            </TableCell>
                          </TableRow>
                          {group.rows.map(renderTransactionRow)}
                        </Fragment>
                      ))}
                </TableBody>
              </Table>
            </Box>
            {groupBy === "none" && (
              <TablePagination
                component="div"
                count={transactions.length}
                page={page}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={rowsPerPageOptions}
                onPageChange={(_, nextPage) => setPage(nextPage)}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(0);
                }}
              />
            )}
          </>
        )}
      </SectionCard>

      <TransactionDialog
        open={dialogOpen}
        mode={dialogMode}
        initialValue={dialogInitialValue}
        originalTransaction={editingTransaction}
        categories={categoriesQuery.data ?? []}
        accounts={accountsQuery.data ?? []}
        budgets={budgetsQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setDialogMode("create");
          setEditingTransaction(null);
          setDialogInitialValue(null);
        }}
        onEdit={() => {
          setDialogMode("edit");
          setFormError(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={Boolean(deletingTransaction)}
        title="Delete Transaction"
        description={`Delete transaction ${deletingTransaction?.id ?? ""}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingTransaction(null)}
        onConfirm={() => {
          if (deletingTransaction) {
            deleteMutation.mutate(deletingTransaction.id);
          }
        }}
      />
    </>
  );
}
