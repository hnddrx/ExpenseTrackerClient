import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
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
import { ContextualDialog } from "../components/ContextualDialog";
import { MonetaryField } from "../components/MonetaryField";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { SortableTableCell } from "../components/SortableTableCell";
import { TableToolbar } from "../components/TableToolbar";
import { accountService } from "../services/accountService";
import { transferService } from "../services/transferService";
import type { AccountDto } from "../types/account";
import type { CreateTransferDto, TransferDto } from "../types/transfer";
import { rowsPerPageOptions } from "../utils/constants";
import { formatCurrency, formatDate, getApiErrorMessage } from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const transferSchema = z
  .object({
    fromAccountId: z.coerce.number().min(1, "Source account is required."),
    toAccountId: z.coerce.number().min(1, "Destination account is required."),
    amount: z.coerce
      .number()
      .positive("Amount must be greater than zero.")
      .max(999999999),
    transferDate: z.string().min(1, "Transfer date is required."),
    notes: z.string().max(500, "Notes must be 500 characters or fewer.")
  })
  .refine((value) => value.fromAccountId !== value.toAccountId, {
    path: ["toAccountId"],
    message: "Destination must be different from source."
  });

type TransferFormValues = z.infer<typeof transferSchema>;

function toTransferFormValues(transfer: TransferDto): CreateTransferDto {
  return {
    fromAccountId: transfer.fromAccountId,
    toAccountId: transfer.toAccountId,
    amount: transfer.amount,
    transferDate: dayjs(transfer.transferDate).format("YYYY-MM-DD"),
    notes: transfer.notes ?? ""
  };
}

function toDuplicateFormValues(transfer: TransferDto): CreateTransferDto {
  return {
    ...toTransferFormValues(transfer),
    transferDate: dayjs().format("YYYY-MM-DD")
  };
}

type TransferDialogProps = {
  open: boolean;
  initialValue: CreateTransferDto | null;
  isEditing: boolean;
  accounts: AccountDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: CreateTransferDto) => void;
};

function getDefaultAccountIds(transfer: CreateTransferDto | null, accounts: AccountDto[]) {
  const activeAccounts = accounts.filter((account) => account.isActive);

  if (transfer) {
    return {
      fromAccountId: transfer.fromAccountId,
      toAccountId: transfer.toAccountId
    };
  }

  return {
    fromAccountId: activeAccounts[0]?.id ?? 0,
    toAccountId: activeAccounts[1]?.id ?? 0
  };
}

function TransferDialog({
  open,
  initialValue,
  isEditing,
  accounts,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: TransferDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromAccountId: 0,
      toAccountId: 0,
      amount: 0,
      transferDate: dayjs().format("YYYY-MM-DD"),
      notes: ""
    }
  });

  useEffect(() => {
    const accountIds = getDefaultAccountIds(initialValue, accounts);

    reset({
      ...accountIds,
      amount: initialValue?.amount ?? 0,
      transferDate: initialValue
        ? dayjs(initialValue.transferDate).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD"),
      notes: initialValue?.notes ?? ""
    });
  }, [accounts, initialValue, open, reset]);

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? "Edit Transfer" : "New Transfer"}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="transfer-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit(onSubmit)}
        >
          {error && <Alert severity="error">{error}</Alert>}
          {accounts.filter((account) => account.isActive).length < 2 && (
            <Alert severity="warning">At least two active accounts are required.</Alert>
          )}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Controller
              name="fromAccountId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="from-account-label">From</InputLabel>
                  <Select {...field} labelId="from-account-label" label="From">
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
              name="toAccountId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="to-account-label">To</InputLabel>
                  <Select {...field} labelId="to-account-label" label="To">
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
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <MonetaryField
              name="amount"
              control={control}
              label="Amount"
              allowNegative={false}
              fullWidth
            />
            <Controller
              name="transferDate"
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
          form="transfer-form"
          variant="contained"
          disabled={
            isSubmitting ||
            accounts.filter((account) => account.isActive).length < 2 ||
            (isEditing && !isDirty)
          }
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </ContextualDialog>
  );
}

export function TransfersPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransfer, setEditingTransfer] = useState<TransferDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] = useState<CreateTransferDto | null>(null);
  const [deletingTransfer, setDeletingTransfer] = useState<TransferDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("transferDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const transfersQuery = useQuery({
    queryKey: ["transfers"],
    queryFn: transferService.getTransfers
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  const transfers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (transfersQuery.data ?? []).filter((transfer) => {
      if (!searchValue) {
        return true;
      }

      return [
        transfer.fromAccount,
        transfer.toAccount,
        transfer.notes,
        formatDate(transfer.transferDate)
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      transferDate: (transfer) => dayjs(transfer.transferDate).valueOf(),
      fromAccount: (transfer) => transfer.fromAccount,
      toAccount: (transfer) => transfer.toAccount,
      amount: (transfer) => transfer.amount
    });
  }, [search, sortDirection, sortKey, transfersQuery.data]);

  const pageRows = useMemo(
    () => getPageRows(transfers, page, rowsPerPage),
    [page, rowsPerPage, transfers]
  );

  const invalidateTransferSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["transfers"] });
    await queryClient.invalidateQueries({ queryKey: ["accounts"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: CreateTransferDto) => {
      if (editingTransfer) {
        return transferService.updateTransfer(editingTransfer.id, values);
      }

      return transferService.createTransfer(values);
    },
    onSuccess: async () => {
      await invalidateTransferSurfaces();
      setDialogOpen(false);
      setEditingTransfer(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => transferService.deleteTransfer(id),
    onSuccess: async () => {
      await invalidateTransferSurfaces();
      setDeletingTransfer(null);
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

  const openCreate = () => {
    setEditingTransfer(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (transfer: TransferDto) => {
    setEditingTransfer(transfer);
    setDialogInitialValue(toTransferFormValues(transfer));
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (transfer: TransferDto) => {
    setEditingTransfer(null);
    setDialogInitialValue(toDuplicateFormValues(transfer));
    setFormError(null);
    setDialogOpen(true);
  };

  useEffect(() => {
    if (searchParams.get("new") !== "1") {
      return;
    }

    setEditingTransfer(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const refresh = () => {
    void transfersQuery.refetch();
    void accountsQuery.refetch();
  };

  if (transfersQuery.isLoading || accountsQuery.isLoading) {
    return <LoadingState label="Loading transfers" />;
  }

  if (transfersQuery.error || accountsQuery.error) {
    return <ErrorState error={transfersQuery.error || accountsQuery.error} />;
  }

  return (
    <>
      <PageHeader
        title="Transfers"
        eyebrow="Move money between accounts"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New Transfer
          </Button>
        }
      />

      {deleteMutation.error && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">{getApiErrorMessage(deleteMutation.error)}</Alert>
        </Box>
      )}

      <SectionCard
        title={`${transfers.length} Transfers`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={transfersQuery.isFetching || accountsQuery.isFetching}
          />
        }
      >
        {transfers.length === 0 ? (
          <EmptyState
            title="No transfers found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Transfer
              </Button>
            }
          />
        ) : (
          <>
            <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
              <Table className="mobile-card-table">
                <TableHead>
                  <TableRow>
                    <SortableTableCell sortKey="transferDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Date
                    </SortableTableCell>
                    <SortableTableCell sortKey="fromAccount" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      From
                    </SortableTableCell>
                    <SortableTableCell sortKey="toAccount" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      To
                    </SortableTableCell>
                    <SortableTableCell sortKey="amount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Amount
                    </SortableTableCell>
                    <TableCell>Notes</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((transfer) => (
                    <TableRow key={transfer.id} hover>
                      <TableCell data-label="Date">{formatDate(transfer.transferDate)}</TableCell>
                      <TableCell data-label="From" data-mobile="primary">
                        <Typography fontWeight={800}>{transfer.fromAccount}</Typography>
                      </TableCell>
                      <TableCell data-label="To">
                        <Typography fontWeight={800}>{transfer.toAccount}</Typography>
                      </TableCell>
                      <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(transfer.amount)}
                      </TableCell>
                      <TableCell data-label="Notes" sx={{ maxWidth: 320 }}>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {transfer.notes || "-"}
                        </Typography>
                      </TableCell>
                      <TableCell data-label="Actions" data-mobile="actions" align="right">
                        <Tooltip title="Duplicate transfer">
                          <IconButton
                            aria-label={`Duplicate transfer ${transfer.id}`}
                            onClick={() => openDuplicate(transfer)}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit transfer">
                          <IconButton
                            aria-label={`Edit transfer ${transfer.id}`}
                            onClick={() => openEdit(transfer)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete transfer">
                          <IconButton
                            aria-label={`Delete transfer ${transfer.id}`}
                            color="error"
                            onClick={() => setDeletingTransfer(transfer)}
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
              count={transfers.length}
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

      <TransferDialog
        open={dialogOpen}
        initialValue={dialogInitialValue}
        isEditing={Boolean(editingTransfer)}
        accounts={accountsQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingTransfer(null);
          setDialogInitialValue(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ConfirmDialog
        open={Boolean(deletingTransfer)}
        title="Delete Transfer"
        description={`Delete transfer ${deletingTransfer?.id ?? ""}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingTransfer(null)}
        onConfirm={() => {
          if (deletingTransfer) {
            deleteMutation.mutate(deletingTransfer.id);
          }
        }}
      />
    </>
  );
}
