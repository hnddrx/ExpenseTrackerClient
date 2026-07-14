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
import IconButton from "@mui/material/IconButton";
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
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { accountService } from "../services/accountService";
import { categoryService } from "../services/categoryService";
import { transactionService } from "../services/transactionService";
import type { AccountDto } from "../types/account";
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

type TransactionDialogProps = {
  open: boolean;
  initialValue: TransactionDto | null;
  categories: CategoryDto[];
  accounts: AccountDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: CreateTransactionDto) => void;
};

function getInitialCategoryId(transaction: TransactionDto | null, categories: CategoryDto[]) {
  if (!transaction) {
    return categories[0]?.id ?? 0;
  }

  return categories.find((category) => category.name === transaction.category)?.id ?? 0;
}

function getInitialAccountId(transaction: TransactionDto | null, accounts: AccountDto[]) {
  if (!transaction) {
    return accounts.find((account) => account.isActive)?.id ?? accounts[0]?.id ?? 0;
  }

  return transaction.accountId ?? accounts[0]?.id ?? 0;
}

function TransactionDialog({
  open,
  initialValue,
  categories,
  accounts,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: TransactionDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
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
      categoryId: getInitialCategoryId(initialValue, categories),
      accountId: getInitialAccountId(initialValue, accounts),
      amount: initialValue?.amount ?? 0,
      notes: initialValue?.notes ?? "",
      date: initialValue
        ? dayjs(initialValue.date).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD")
    });
  }, [accounts, categories, initialValue, open, reset]);

  const submit = handleSubmit((values) =>
    onSubmit({
      type: values.type as TransactionType,
      categoryId: values.categoryId,
      accountId: values.accountId,
      amount: values.amount,
      notes: values.notes ?? "",
      date: values.date
    })
  );

  return (
    <Dialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialValue ? "Edit Transaction" : "New Transaction"}</DialogTitle>
      <DialogContent>
        <Stack component="form" id="transaction-form" spacing={2.25} sx={{ pt: 1 }} onSubmit={submit}>
          {error && <Alert severity="error">{error}</Alert>}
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
                  <Select {...field} labelId="transaction-type-label" label="Type">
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
                    disabled={categories.length === 0}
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
                    disabled={accounts.length === 0}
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
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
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
            (Boolean(initialValue) && !isDirty)
          }
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function ExpensesPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);
  const [deletingTransaction, setDeletingTransaction] = useState<TransactionDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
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

  useEffect(() => {
    setPage(0);
  }, [search, typeFilter]);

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
      setEditingTransaction(null);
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
    setEditingTransaction(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (transaction: TransactionDto) => {
    setEditingTransaction(transaction);
    setFormError(null);
    setDialogOpen(true);
  };

  useEffect(() => {
    if (searchParams.get("new") !== "1") {
      return;
    }

    setEditingTransaction(null);
    setFormError(null);
    setDialogOpen(true);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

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
  };

  if (transactionsQuery.isLoading || categoriesQuery.isLoading || accountsQuery.isLoading) {
    return <LoadingState label="Loading transactions" />;
  }

  if (transactionsQuery.error || categoriesQuery.error || accountsQuery.error) {
    return (
      <ErrorState
        error={transactionsQuery.error || categoriesQuery.error || accountsQuery.error}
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
            New Transaction
          </Button>
        }
      />

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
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
              accountsQuery.isFetching
            }
          >
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel id="transaction-filter-label">Type</InputLabel>
              <Select
                labelId="transaction-filter-label"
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
          </TableToolbar>
        }
      >
        {transactions.length === 0 ? (
          <EmptyState
            title="No transactions found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Transaction
              </Button>
            }
          />
        ) : (
          <>
            <Box sx={{ overflowX: "auto" }}>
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
                  {pageRows.map((transaction) => (
                    <TableRow key={transaction.id} hover>
                      <TableCell data-label="Date">{formatDate(transaction.date)}</TableCell>
                      <TableCell data-label="Category">
                        <Typography fontWeight={800}>{transaction.category}</Typography>
                      </TableCell>
                      <TableCell data-label="Account">{transaction.account || "-"}</TableCell>
                      <TableCell data-label="Type">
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
                      <TableCell data-label="Notes" sx={{ maxWidth: 260 }}>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {transaction.notes || "-"}
                        </Typography>
                      </TableCell>
                      <TableCell data-label="Amount" align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(transaction.amount)}
                      </TableCell>
                      <TableCell data-label="Actions" align="right">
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
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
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
          </>
        )}
      </SectionCard>

      <TransactionDialog
        open={dialogOpen}
        initialValue={editingTransaction}
        categories={categoriesQuery.data ?? []}
        accounts={accountsQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingTransaction(null);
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
