import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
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
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ContextualDialog } from "../components/ContextualDialog";
import { MetricCard } from "../components/MetricCard";
import { MonetaryField } from "../components/MonetaryField";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SetupJourney } from "../components/SetupJourney";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { accountService } from "../services/accountService";
import { categoryService } from "../services/categoryService";
import { transactionService } from "../services/transactionService";
import { AccountType, type AccountDetailsDto, type AccountDto } from "../types/account";
import {
  accountIconOptions,
  accountTypeOptions,
  rowsPerPageOptions
} from "../utils/constants";
import { formatCurrency, formatDate, getApiErrorMessage } from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const accountSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(100),
  type: z.coerce
    .number()
    .refine((value) => accountTypeOptions.some((option) => option.value === value), {
      message: "Select an account type."
    }),
  openingBalance: z.coerce.number(),
  currency: z.string().trim().length(3, "Currency must be a 3-letter code."),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color."),
  icon: z.string().trim().min(1, "Icon is required.").max(100),
  includeInNetWorth: z.boolean(),
  isActive: z.boolean()
});

type AccountFormValues = z.infer<typeof accountSchema>;

const defaultAccountFormValues: AccountFormValues = {
  name: "",
  type: AccountType.Cash,
  openingBalance: 0,
  currency: "PHP",
  color: "#6366F1",
  icon: "account_balance_wallet",
  includeInNetWorth: true,
  isActive: true
};

function toAccountFormValues(account: AccountDto): AccountFormValues {
  return {
    name: account.name,
    type: account.type,
    openingBalance: account.openingBalance,
    currency: account.currency,
    color: account.color || "#6366F1",
    icon: account.icon || "account_balance_wallet",
    includeInNetWorth: account.includeInNetWorth,
    isActive: account.isActive
  };
}

function toDuplicateFormValues(account: AccountDto): AccountFormValues {
  return {
    ...toAccountFormValues(account),
    name: `${account.name} (Copy)`,
    isActive: true
  };
}

function getAccountTypeLabel(type: AccountType) {
  return accountTypeOptions.find((option) => option.value === type)?.label ?? "Other";
}

type AccountDialogProps = {
  open: boolean;
  initialValue: AccountFormValues | null;
  isEditing: boolean;
  openingBalanceLocked: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: AccountFormValues) => void;
};

function AccountDialog({
  open,
  initialValue,
  isEditing,
  openingBalanceLocked,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: AccountDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: defaultAccountFormValues
  });

  useEffect(() => {
    reset(initialValue ?? defaultAccountFormValues);
  }, [initialValue, open, reset]);

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? "Edit Account" : "New Account"}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="account-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error && <Alert severity="error">{error}</Alert>}
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Name"
                error={Boolean(fieldState.error)}
                helperText={fieldState.error?.message}
                fullWidth
              />
            )}
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="account-type-label">Type</InputLabel>
                  <Select {...field} labelId="account-type-label" label="Type">
                    {accountTypeOptions.map((option) => (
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
              name="currency"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Currency"
                  inputProps={{ maxLength: 3 }}
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
          </Stack>
          <Tooltip
            title={
              openingBalanceLocked
                ? "Opening balance can't be changed once transactions exist for this account."
                : ""
            }
          >
            <Box>
              <MonetaryField
                name="openingBalance"
                control={control}
                label="Opening Balance"
                allowNegative
                disabled={openingBalanceLocked}
                helperText={
                  openingBalanceLocked
                    ? "Opening balance can't be changed once transactions exist for this account."
                    : undefined
                }
                fullWidth
              />
            </Box>
          </Tooltip>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="color"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Color"
                  type="color"
                  error={Boolean(fieldState.error)}
                  helperText={fieldState.error?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="icon"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="account-icon-label">Icon</InputLabel>
                  <Select {...field} labelId="account-icon-label" label="Icon">
                    {accountIconOptions.map((icon) => (
                      <MenuItem key={icon} value={icon}>
                        {icon}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{fieldState.error?.message}</FormHelperText>
                </FormControl>
              )}
            />
          </Stack>
          <Controller
            name="includeInNetWorth"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={field.onChange} />}
                label="Include in net worth"
              />
            )}
          />
          {isEditing && (
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch checked={field.value} onChange={field.onChange} />}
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
          form="account-form"
          variant="contained"
          disabled={isSubmitting || (isEditing && !isDirty)}
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </ContextualDialog>
  );
}

type AccountDetailsDialogProps = {
  account: AccountDetailsDto | undefined;
  isLoading: boolean;
  error: unknown;
  open: boolean;
  onClose: () => void;
};

function AccountDetailsDialog({
  account,
  isLoading,
  error,
  open,
  onClose
}: AccountDetailsDialogProps) {
  return (
    <ContextualDialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Account Details</DialogTitle>
      <DialogContent>
        {isLoading && <LoadingState label="Loading account" />}
        {account && (
          <Stack spacing={2.5}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <MetricCard
                title="Current Balance"
                value={formatCurrency(account.currentBalance)}
                icon={<AccountBalanceWalletIcon fontSize="small" />}
              />
              <MetricCard
                title="Opening Balance"
                value={formatCurrency(account.openingBalance)}
              />
              <MetricCard
                title="Transactions"
                value={`${account.transactionCount}`}
                tone="neutral"
              />
            </Stack>
            <SectionCard title="Recent Transfers">
              {account.recentTransfers.length === 0 ? (
                <EmptyState title="No recent transfers" />
              ) : (
                <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
                  <Table size="small" className="mobile-card-table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Direction</TableCell>
                        <TableCell>Other Account</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Notes</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {account.recentTransfers.map((transfer) => (
                        <TableRow key={transfer.transferId} hover>
                          <TableCell data-label="Date">{formatDate(transfer.transferDate)}</TableCell>
                          <TableCell data-label="Direction">{transfer.direction}</TableCell>
                          <TableCell data-label="Other account" data-mobile="primary">{transfer.otherAccount}</TableCell>
                          <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 800 }}>
                            {formatCurrency(transfer.amount)}
                          </TableCell>
                          <TableCell data-label="Notes">{transfer.notes || "No notes"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              )}
            </SectionCard>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </ContextualDialog>
  );
}

export function AccountsPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] = useState<AccountFormValues | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<AccountDto | null>(null);
  const [detailsAccountId, setDetailsAccountId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const summaryQuery = useQuery({
    queryKey: ["accounts", "summary"],
    queryFn: accountService.getSummary
  });
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.getCategories
  });
  const transactionsQuery = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionService.getTransactions
  });
  const detailsQuery = useQuery({
    queryKey: ["accounts", detailsAccountId],
    queryFn: () => accountService.getAccount(detailsAccountId ?? 0),
    enabled: detailsAccountId !== null
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  useEffect(() => {
    if (searchParams.get("new") !== "1") {
      return;
    }

    setEditingAccount(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("new");
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const accounts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (accountsQuery.data ?? []).filter((account) => {
      if (!searchValue) {
        return true;
      }

      return [
        account.name,
        account.currency,
        account.icon,
        getAccountTypeLabel(account.type),
        account.isActive ? "active" : "inactive"
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      name: (account) => account.name,
      type: (account) => getAccountTypeLabel(account.type),
      openingBalance: (account) => account.openingBalance,
      currentBalance: (account) => account.currentBalance,
      currency: (account) => account.currency,
      transactionCount: (account) => account.transactionCount,
      isActive: (account) => account.isActive
    });
  }, [accountsQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(
    () => getPageRows(accounts, page, rowsPerPage),
    [accounts, page, rowsPerPage]
  );

  const saveMutation = useMutation({
    mutationFn: (values: AccountFormValues) => {
      if (editingAccount) {
        return accountService.updateAccount(editingAccount.id, {
          name: values.name,
          type: values.type as AccountType,
          openingBalance: values.openingBalance,
          currency: values.currency,
          color: values.color,
          icon: values.icon,
          includeInNetWorth: values.includeInNetWorth,
          isActive: values.isActive
        });
      }

      return accountService.createAccount({
        name: values.name,
        type: values.type as AccountType,
        openingBalance: values.openingBalance,
        currency: values.currency,
        color: values.color,
        icon: values.icon,
        includeInNetWorth: values.includeInNetWorth
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["accounts"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setDialogOpen(false);
      setEditingAccount(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => accountService.deleteAccount(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setDeletingAccount(null);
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
    void accountsQuery.refetch();
    void summaryQuery.refetch();
  };

  const openCreate = () => {
    setEditingAccount(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (account: AccountDto) => {
    setEditingAccount(account);
    setDialogInitialValue(toAccountFormValues(account));
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (account: AccountDto) => {
    setEditingAccount(null);
    setDialogInitialValue(toDuplicateFormValues(account));
    setFormError(null);
    setDialogOpen(true);
  };

  if (
    accountsQuery.isLoading ||
    summaryQuery.isLoading ||
    categoriesQuery.isLoading ||
    transactionsQuery.isLoading
  ) {
    return <LoadingState label="Loading accounts" />;
  }

  if (accountsQuery.error || summaryQuery.error || categoriesQuery.error || transactionsQuery.error) {
    return (
      <ErrorState
        error={accountsQuery.error || summaryQuery.error || categoriesQuery.error || transactionsQuery.error}
      />
    );
  }

  const summary = summaryQuery.data;
  const activeAccountCount = (accountsQuery.data ?? []).filter((account) => account.isActive).length;
  const categoryCount = categoriesQuery.data?.length ?? 0;
  const transactionCount = transactionsQuery.data?.length ?? 0;

  return (
    <>
      <PageHeader
        title="Accounts"
        eyebrow="Cash, banks, cards, and balances"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New Account
          </Button>
        }
      />

      {(activeAccountCount === 0 || categoryCount === 0 || transactionCount === 0) && (
        <SetupJourney
          accountCount={activeAccountCount}
          categoryCount={categoryCount}
          transactionCount={transactionCount}
          compact
        />
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2
        }}
      >
        <MetricCard title="Assets" value={formatCurrency(summary?.totalAssets ?? 0)} />
        <MetricCard
          title="Liabilities"
          value={formatCurrency(summary?.totalLiabilities ?? 0)}
          tone="warning"
        />
        <MetricCard title="Net Worth" value={formatCurrency(summary?.netWorth ?? 0)} />
        <MetricCard
          title="Active Accounts"
          value={`${summary?.activeAccountCount ?? 0}`}
          tone="neutral"
        />
      </Box>

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
        </Box>
      )}

      <SectionCard
        title={`${accounts.length} Accounts`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={accountsQuery.isFetching || summaryQuery.isFetching}
          />
        }
      >
        {accounts.length === 0 ? (
          <EmptyState
            title="No accounts found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Account
              </Button>
            }
          />
        ) : (
          <>
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Name
                    </SortableTableCell>
                    <SortableTableCell sortKey="type" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Type
                    </SortableTableCell>
                    <SortableTableCell sortKey="currency" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Currency
                    </SortableTableCell>
                    <SortableTableCell sortKey="openingBalance" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Opening
                    </SortableTableCell>
                    <SortableTableCell sortKey="currentBalance" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Current
                    </SortableTableCell>
                    <SortableTableCell sortKey="transactionCount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Transactions
                    </SortableTableCell>
                    <SortableTableCell sortKey="isActive" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Status
                    </SortableTableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((account) => (
                    <TableRow key={account.id} hover>
                      <TableCell data-label="Name" data-mobile="primary">
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: 0.75,
                              bgcolor: account.color,
                              border: 1,
                              borderColor: "divider"
                            }}
                          />
                          <Typography fontWeight={800}>{account.name}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Type">{getAccountTypeLabel(account.type)}</TableCell>
                      <TableCell data-label="Currency">{account.currency}</TableCell>
                      <TableCell data-label="Opening" align="right">{formatCurrency(account.openingBalance)}</TableCell>
                      <TableCell data-label="Current" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(account.currentBalance)}
                      </TableCell>
                      <TableCell data-label="Transactions" align="right">{account.transactionCount}</TableCell>
                      <TableCell data-label="Status">
                        <Chip
                          size="small"
                          label={account.isActive ? "Active" : "Inactive"}
                          color={account.isActive ? "success" : "default"}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell data-label="Actions" data-mobile="actions" align="right">
                        <Tooltip title="View account">
                          <IconButton
                            aria-label={`View ${account.name}`}
                            onClick={() => setDetailsAccountId(account.id)}
                          >
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Duplicate account">
                          <IconButton
                            aria-label={`Duplicate ${account.name}`}
                            onClick={() => openDuplicate(account)}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit account">
                          <IconButton aria-label={`Edit ${account.name}`} onClick={() => openEdit(account)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete account">
                          <IconButton
                            aria-label={`Delete ${account.name}`}
                            color="error"
                            onClick={() => setDeletingAccount(account)}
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
              count={accounts.length}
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

      <AccountDialog
        open={dialogOpen}
        initialValue={dialogInitialValue}
        isEditing={Boolean(editingAccount)}
        openingBalanceLocked={(editingAccount?.transactionCount ?? 0) > 0}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingAccount(null);
          setDialogInitialValue(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <AccountDetailsDialog
        open={detailsAccountId !== null}
        account={detailsQuery.data}
        isLoading={detailsQuery.isLoading}
        error={detailsQuery.error}
        onClose={() => setDetailsAccountId(null)}
      />

      <ConfirmDialog
        open={Boolean(deletingAccount)}
        title="Delete Account"
        description={`Delete ${deletingAccount?.name ?? "this account"}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingAccount(null)}
        onConfirm={() => {
          if (deletingAccount) {
            deleteMutation.mutate(deletingAccount.id);
          }
        }}
      />
    </>
  );
}
