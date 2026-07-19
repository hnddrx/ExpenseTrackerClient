import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import SavingsIcon from "@mui/icons-material/Savings";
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
import dayjs from "dayjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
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
import { financialGoalService } from "../services/financialGoalService";
import type { AccountDto } from "../types/account";
import {
  FinancialGoalStatus,
  type AddGoalContributionDto,
  type FinancialGoalDto,
  type GoalContributionDto
} from "../types/financialGoal";
import {
  financialGoalStatusOptions,
  goalIconOptions,
  rowsPerPageOptions
} from "../utils/constants";
import {
  formatCurrency,
  formatDate,
  formatPercent,
  getApiErrorMessage
} from "../utils/formatters";
import { getPageRows, sortRows, type SortDirection } from "../utils/table";

const optionalAccountSchema = z.coerce
  .number()
  .transform((value) => (value > 0 ? value : null));

const goalSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required.").max(150),
    targetAmount: z.coerce.number().min(1, "Target must be at least 1.").max(999999999),
    startingAmount: z.coerce.number().min(0, "Starting amount cannot be negative."),
    startDate: z.string().min(1, "Start date is required."),
    targetDate: z.string(),
    accountId: optionalAccountSchema,
    status: z.coerce
      .number()
      .refine((value) => financialGoalStatusOptions.some((option) => option.value === value), {
        message: "Select a status."
      }),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color."),
    icon: z.string().trim().min(1, "Icon is required.").max(100),
    notes: z.string().max(500, "Notes must be 500 characters or fewer.")
  })
  .refine(
    (value) =>
      !value.targetDate ||
      dayjs(value.targetDate).startOf("day").valueOf() >=
        dayjs(value.startDate).startOf("day").valueOf(),
    {
      path: ["targetDate"],
      message: "Target date cannot be earlier than start date."
    }
  );

const contributionSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than zero.").max(999999999),
  contributionDate: z.string().min(1, "Contribution date is required."),
  accountId: optionalAccountSchema,
  notes: z.string().max(500, "Notes must be 500 characters or fewer.")
});

type GoalFormValues = z.infer<typeof goalSchema>;
type ContributionFormValues = z.infer<typeof contributionSchema>;

function toGoalFormValues(goal: FinancialGoalDto): GoalFormValues {
  return {
    name: goal.name,
    targetAmount: goal.targetAmount,
    startingAmount: goal.startingAmount,
    startDate: dayjs(goal.startDate).format("YYYY-MM-DD"),
    targetDate: goal.targetDate ? dayjs(goal.targetDate).format("YYYY-MM-DD") : "",
    accountId: goal.accountId,
    status: goal.status,
    color: goal.color || "#6366F1",
    icon: goal.icon || "flag",
    notes: goal.notes ?? ""
  };
}

function toDuplicateFormValues(goal: FinancialGoalDto): GoalFormValues {
  return {
    ...toGoalFormValues(goal),
    name: `${goal.name} (Copy)`,
    status: FinancialGoalStatus.Active
  };
}

function getGoalStatusLabel(status: FinancialGoalStatus) {
  return financialGoalStatusOptions.find((option) => option.value === status)?.label ?? "Active";
}

function getGoalStatusColor(status: FinancialGoalStatus) {
  if (status === FinancialGoalStatus.Completed) {
    return "success";
  }

  if (status === FinancialGoalStatus.Paused) {
    return "warning";
  }

  if (status === FinancialGoalStatus.Cancelled) {
    return "default";
  }

  return "primary";
}

type GoalDialogProps = {
  open: boolean;
  initialValue: GoalFormValues | null;
  isEditing: boolean;
  accounts: AccountDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: GoalFormValues) => void;
};

function GoalDialog({
  open,
  initialValue,
  isEditing,
  accounts,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: GoalDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty }
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema) as any,
    defaultValues: {
      name: "",
      targetAmount: 0,
      startingAmount: 0,
      startDate: dayjs().format("YYYY-MM-DD"),
      targetDate: "",
      accountId: null,
      status: FinancialGoalStatus.Active,
      color: "#6366F1",
      icon: "flag",
      notes: ""
    }
  });

  useEffect(() => {
    reset({
      name: initialValue?.name ?? "",
      targetAmount: initialValue?.targetAmount ?? 0,
      startingAmount: initialValue?.startingAmount ?? 0,
      startDate: initialValue?.startDate ?? dayjs().format("YYYY-MM-DD"),
      targetDate: initialValue?.targetDate ?? "",
      accountId: initialValue?.accountId ?? null,
      status: initialValue?.status ?? FinancialGoalStatus.Active,
      color: initialValue?.color || "#6366F1",
      icon: initialValue?.icon || "flag",
      notes: initialValue?.notes ?? ""
    });
  }, [initialValue, open, reset]);

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? "Edit Financial Goal" : "New Financial Goal"}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="goal-form"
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
            <MonetaryField
              name="targetAmount"
              control={control}
              label="Target Amount"
              allowNegative={false}
              fullWidth
            />
            <MonetaryField
              name="startingAmount"
              control={control}
              label="Starting Amount"
              allowNegative={false}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
              name="targetDate"
              control={control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="Target Date"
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
              name="accountId"
              control={control}
              render={({ field, fieldState }) => (
                <FormControl fullWidth error={Boolean(fieldState.error)}>
                  <InputLabel id="goal-account-label">Account</InputLabel>
                  <Select
                    value={field.value ?? 0}
                    onChange={(event) => field.onChange(Number(event.target.value))}
                    labelId="goal-account-label"
                    label="Account"
                  >
                    <MenuItem value={0}>None</MenuItem>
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
            {isEditing && (
              <Controller
                name="status"
                control={control}
                render={({ field, fieldState }) => (
                  <FormControl fullWidth error={Boolean(fieldState.error)}>
                    <InputLabel id="goal-status-label">Status</InputLabel>
                    <Select {...field} labelId="goal-status-label" label="Status">
                      {financialGoalStatusOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>{fieldState.error?.message}</FormHelperText>
                  </FormControl>
                )}
              />
            )}
          </Stack>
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
                  <InputLabel id="goal-icon-label">Icon</InputLabel>
                  <Select {...field} labelId="goal-icon-label" label="Icon">
                    {goalIconOptions.map((icon) => (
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
          form="goal-form"
          variant="contained"
          disabled={isSubmitting || (isEditing && !isDirty)}
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </ContextualDialog>
  );
}

type ContributionDialogProps = {
  open: boolean;
  goal: FinancialGoalDto | null;
  accounts: AccountDto[];
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: AddGoalContributionDto) => void;
};

function ContributionDialog({
  open,
  goal,
  accounts,
  isSubmitting,
  error,
  onClose,
  onSubmit
}: ContributionDialogProps) {
  const { control, handleSubmit, reset } = useForm<ContributionFormValues>({
    resolver: zodResolver(contributionSchema) as any,
    defaultValues: {
      amount: 0,
      contributionDate: dayjs().format("YYYY-MM-DD"),
      accountId: null,
      notes: ""
    }
  });

  useEffect(() => {
    reset({
      amount: 0,
      contributionDate: dayjs().format("YYYY-MM-DD"),
      accountId: goal?.accountId ?? null,
      notes: ""
    });
  }, [goal, open, reset]);

  return (
    <ContextualDialog open={open} onClose={isSubmitting ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Add Contribution</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="contribution-form"
          spacing={2.25}
          sx={{ pt: 1 }}
          onSubmit={handleSubmit((values) =>
            onSubmit({
              amount: values.amount,
              contributionDate: values.contributionDate,
              accountId: values.accountId,
              notes: values.notes
            })
          )}
        >
          {error && <Alert severity="error">{error}</Alert>}
          {goal && (
            <Alert severity="info">
              {goal.name}: {formatCurrency(goal.remainingAmount)} remaining.
            </Alert>
          )}
          <MonetaryField
            name="amount"
            control={control}
            label="Amount"
            allowNegative={false}
            fullWidth
          />
          <Controller
            name="contributionDate"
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
          <Controller
            name="accountId"
            control={control}
            render={({ field, fieldState }) => (
              <FormControl fullWidth error={Boolean(fieldState.error)}>
                <InputLabel id="contribution-account-label">Account</InputLabel>
                <Select
                  value={field.value ?? 0}
                  onChange={(event) => field.onChange(Number(event.target.value))}
                  labelId="contribution-account-label"
                  label="Account"
                >
                  <MenuItem value={0}>None</MenuItem>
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
          form="contribution-form"
          variant="contained"
          disabled={isSubmitting || !goal}
        >
          {isSubmitting ? "Saving" : "Save"}
        </Button>
      </DialogActions>
    </ContextualDialog>
  );
}

type GoalDetailsDialogProps = {
  goal: FinancialGoalDto | undefined;
  isLoading: boolean;
  error: Error | null;
  open: boolean;
  onClose: () => void;
  onAddContribution: (goal: FinancialGoalDto) => void;
  onDeleteContribution: (goal: FinancialGoalDto, contribution: GoalContributionDto) => void;
};

function GoalDetailsDialog({
  goal,
  isLoading,
  error,
  open,
  onClose,
  onAddContribution,
  onDeleteContribution
}: GoalDetailsDialogProps) {
  return (
    <ContextualDialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Goal Details</DialogTitle>
      <DialogContent>
        {isLoading && <LoadingState label="Loading goal" />}
        {error && <ErrorState error={error as Error} />}
        {goal && (
          <Stack spacing={2.5}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <MetricCard title="Saved" value={formatCurrency(goal.savedAmount)} />
              <MetricCard title="Remaining" value={formatCurrency(goal.remainingAmount)} />
              <MetricCard
                title="Progress"
                value={formatPercent(goal.percentageCompleted)}
                tone={goal.isCompleted ? "success" : "primary"}
              />
            </Stack>
            <Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(goal.percentageCompleted, 100)}
                sx={{ height: 10, borderRadius: 1 }}
              />
            </Box>
            <SectionCard
              title="Contributions"
              action={
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => onAddContribution(goal)}
                  disabled={
                    goal.status === FinancialGoalStatus.Paused ||
                    goal.status === FinancialGoalStatus.Cancelled
                  }
                >
                  Add
                </Button>
              }
            >
              {goal.contributions.length === 0 ? (
                <EmptyState title="No contributions yet" />
              ) : (
                <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
                  <Table size="small" className="mobile-card-table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell>Account</TableCell>
                        <TableCell align="right">Amount</TableCell>
                        <TableCell>Notes</TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {goal.contributions.map((contribution) => (
                        <TableRow key={contribution.id} hover>
                          <TableCell data-label="Date">{formatDate(contribution.contributionDate)}</TableCell>
                          <TableCell data-label="Account" data-mobile="primary">{contribution.account || "No account"}</TableCell>
                          <TableCell data-label="Amount" data-mobile="amount" align="right" sx={{ fontWeight: 800 }}>
                            {formatCurrency(contribution.amount)}
                          </TableCell>
                          <TableCell data-label="Notes">{contribution.notes || "No notes"}</TableCell>
                          <TableCell data-label="Actions" data-mobile="actions" align="right">
                            <Tooltip title="Delete contribution">
                              <IconButton
                                aria-label={`Delete contribution ${contribution.id}`}
                                color="error"
                                onClick={() => onDeleteContribution(goal, contribution)}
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

export function FinancialGoalsPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoalDto | null>(null);
  const [dialogInitialValue, setDialogInitialValue] = useState<GoalFormValues | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<FinancialGoalDto | null>(null);
  const [detailsGoalId, setDetailsGoalId] = useState<number | null>(null);
  const [contributionGoal, setContributionGoal] = useState<FinancialGoalDto | null>(null);
  const [deletingContribution, setDeletingContribution] = useState<{
    goal: FinancialGoalDto;
    contribution: GoalContributionDto;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [contributionError, setContributionError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const goalsQuery = useQuery({
    queryKey: ["financial-goals"],
    queryFn: financialGoalService.getGoals
  });
  const summaryQuery = useQuery({
    queryKey: ["financial-goals", "summary"],
    queryFn: financialGoalService.getSummary
  });
  const accountsQuery = useQuery({
    queryKey: ["accounts"],
    queryFn: accountService.getAccounts
  });
  const detailsQuery = useQuery({
    queryKey: ["financial-goals", detailsGoalId],
    queryFn: () => financialGoalService.getGoal(detailsGoalId ?? 0),
    enabled: detailsGoalId !== null
  });

  useEffect(() => {
    setPage(0);
  }, [search]);

  const goals = useMemo(() => {
    const searchValue = search.trim().toLowerCase();
    const filtered = (goalsQuery.data ?? []).filter((goal) => {
      if (!searchValue) {
        return true;
      }

      return [
        goal.name,
        goal.account,
        goal.notes,
        getGoalStatusLabel(goal.status),
        goal.isOverdue ? "overdue" : ""
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    });

    return sortRows(filtered, sortKey, sortDirection, {
      name: (goal) => goal.name,
      account: (goal) => goal.account,
      status: (goal) => goal.status,
      targetAmount: (goal) => goal.targetAmount,
      savedAmount: (goal) => goal.savedAmount,
      remainingAmount: (goal) => goal.remainingAmount,
      percentageCompleted: (goal) => goal.percentageCompleted,
      targetDate: (goal) => (goal.targetDate ? dayjs(goal.targetDate).valueOf() : 0)
    });
  }, [goalsQuery.data, search, sortDirection, sortKey]);

  const pageRows = useMemo(
    () => getPageRows(goals, page, rowsPerPage),
    [goals, page, rowsPerPage]
  );

  const invalidateGoalSurfaces = async () => {
    await queryClient.invalidateQueries({ queryKey: ["financial-goals"] });
  };

  const saveMutation = useMutation({
    mutationFn: (values: GoalFormValues) => {
      if (editingGoal) {
        return financialGoalService.updateGoal(editingGoal.id, {
          name: values.name,
          targetAmount: values.targetAmount,
          startingAmount: values.startingAmount,
          targetDate: values.targetDate || null,
          accountId: values.accountId,
          status: values.status as FinancialGoalStatus,
          color: values.color,
          icon: values.icon,
          notes: values.notes
        });
      }

      return financialGoalService.createGoal({
        name: values.name,
        targetAmount: values.targetAmount,
        startingAmount: values.startingAmount,
        startDate: values.startDate,
        targetDate: values.targetDate || null,
        accountId: values.accountId,
        color: values.color,
        icon: values.icon,
        notes: values.notes
      });
    },
    onSuccess: async () => {
      await invalidateGoalSurfaces();
      setDialogOpen(false);
      setEditingGoal(null);
      setDialogInitialValue(null);
      setFormError(null);
    },
    onError: (error) => setFormError(getApiErrorMessage(error))
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => financialGoalService.deleteGoal(id),
    onSuccess: async () => {
      await invalidateGoalSurfaces();
      setDeletingGoal(null);
    }
  });

  const contributionMutation = useMutation({
    mutationFn: (payload: AddGoalContributionDto) => {
      if (!contributionGoal) {
        throw new Error("Select a goal first.");
      }

      return financialGoalService.addContribution(contributionGoal.id, payload);
    },
    onSuccess: async () => {
      await invalidateGoalSurfaces();
      if (detailsGoalId) {
        await queryClient.invalidateQueries({ queryKey: ["financial-goals", detailsGoalId] });
      }
      setContributionGoal(null);
      setContributionError(null);
    },
    onError: (error) => setContributionError(getApiErrorMessage(error))
  });

  const deleteContributionMutation = useMutation({
    mutationFn: (value: { goalId: number; contributionId: number }) =>
      financialGoalService.deleteContribution(value.goalId, value.contributionId),
    onSuccess: async () => {
      await invalidateGoalSurfaces();
      if (detailsGoalId) {
        await queryClient.invalidateQueries({ queryKey: ["financial-goals", detailsGoalId] });
      }
      setDeletingContribution(null);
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
    void goalsQuery.refetch();
    void summaryQuery.refetch();
    void accountsQuery.refetch();
  };

  const openCreate = () => {
    setEditingGoal(null);
    setDialogInitialValue(null);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (goal: FinancialGoalDto) => {
    setEditingGoal(goal);
    setDialogInitialValue(toGoalFormValues(goal));
    setFormError(null);
    setDialogOpen(true);
  };

  const openDuplicate = (goal: FinancialGoalDto) => {
    setEditingGoal(null);
    setDialogInitialValue(toDuplicateFormValues(goal));
    setFormError(null);
    setDialogOpen(true);
  };

  const loading = goalsQuery.isLoading || summaryQuery.isLoading || accountsQuery.isLoading;
  const error = goalsQuery.error || summaryQuery.error || accountsQuery.error;

  if (loading) {
    return <LoadingState label="Loading financial goals" />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  const summary = summaryQuery.data;

  return (
    <>
      <PageHeader
        title="Financial Goals"
        eyebrow="Savings targets and contributions"
        action={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New Goal
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2
        }}
      >
        <MetricCard
          title="Saved"
          value={formatCurrency(summary?.totalSavedAmount ?? 0)}
          tone="success"
          icon={<SavingsIcon fontSize="small" />}
        />
        <MetricCard title="Target" value={formatCurrency(summary?.totalTargetAmount ?? 0)} />
        <MetricCard
          title="Remaining"
          value={formatCurrency(summary?.totalRemainingAmount ?? 0)}
          tone="warning"
        />
        <MetricCard
          title="Overall Progress"
          value={formatPercent(summary?.overallPercentageCompleted ?? 0)}
          tone="primary"
        />
      </Box>

      {(deleteMutation.error || deleteContributionMutation.error) && (
        <Box sx={{ mb: 2 }}>
          <Alert severity="error">
            {getApiErrorMessage(deleteMutation.error || deleteContributionMutation.error)}
          </Alert>
        </Box>
      )}

      <SectionCard
        title={`${goals.length} Goals`}
        action={
          <TableToolbar
            search={search}
            onSearchChange={setSearch}
            onRefresh={refresh}
            isRefreshing={
              goalsQuery.isFetching || summaryQuery.isFetching || accountsQuery.isFetching
            }
          />
        }
      >
        {goals.length === 0 ? (
          <EmptyState
            title="No goals found"
            action={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New Goal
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
                      Goal
                    </SortableTableCell>
                    <SortableTableCell sortKey="status" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Status
                    </SortableTableCell>
                    <SortableTableCell sortKey="targetDate" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Target Date
                    </SortableTableCell>
                    <SortableTableCell sortKey="targetAmount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Target
                    </SortableTableCell>
                    <SortableTableCell sortKey="savedAmount" activeKey={sortKey} direction={sortDirection} onSort={handleSort} align="right">
                      Saved
                    </SortableTableCell>
                    <SortableTableCell sortKey="percentageCompleted" activeKey={sortKey} direction={sortDirection} onSort={handleSort}>
                      Progress
                    </SortableTableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pageRows.map((goal) => (
                    <TableRow key={goal.id} hover>
                      <TableCell data-label="Goal" data-mobile="primary">
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: 0.75,
                              bgcolor: goal.color,
                              border: 1,
                              borderColor: "divider"
                            }}
                          />
                          <Box>
                            <Typography fontWeight={800}>{goal.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {goal.account || "No account"}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Status">
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            size="small"
                            label={getGoalStatusLabel(goal.status)}
                            color={getGoalStatusColor(goal.status)}
                            variant="outlined"
                          />
                          {goal.isOverdue && <Chip size="small" label="Overdue" color="error" />}
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Target Date">{goal.targetDate ? formatDate(goal.targetDate) : "-"}</TableCell>
                      <TableCell data-label="Target" align="right">{formatCurrency(goal.targetAmount)}</TableCell>
                      <TableCell data-label="Saved" data-mobile="amount" align="right" sx={{ fontWeight: 900 }}>
                        {formatCurrency(goal.savedAmount)}
                      </TableCell>
                      <TableCell data-label="Progress" sx={{ minWidth: 180 }}>
                        <Stack spacing={0.75}>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(goal.percentageCompleted, 100)}
                            sx={{ height: 8, borderRadius: 1 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {formatPercent(goal.percentageCompleted)}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell data-label="Actions" data-mobile="actions" align="right">
                        <Tooltip title="View goal">
                          <IconButton
                            aria-label={`View ${goal.name}`}
                            onClick={() => setDetailsGoalId(goal.id)}
                          >
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Add contribution">
                          <IconButton
                            aria-label={`Add contribution to ${goal.name}`}
                            onClick={() => setContributionGoal(goal)}
                            disabled={
                              goal.status === FinancialGoalStatus.Paused ||
                              goal.status === FinancialGoalStatus.Cancelled
                            }
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Duplicate goal">
                          <IconButton
                            aria-label={`Duplicate ${goal.name}`}
                            onClick={() => openDuplicate(goal)}
                          >
                            <ContentCopyIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Edit goal">
                          <IconButton aria-label={`Edit ${goal.name}`} onClick={() => openEdit(goal)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete goal">
                          <IconButton
                            aria-label={`Delete ${goal.name}`}
                            color="error"
                            onClick={() => setDeletingGoal(goal)}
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
              count={goals.length}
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

      <GoalDialog
        open={dialogOpen}
        initialValue={dialogInitialValue}
        isEditing={Boolean(editingGoal)}
        accounts={accountsQuery.data ?? []}
        isSubmitting={saveMutation.isPending}
        error={formError}
        onClose={() => {
          setDialogOpen(false);
          setEditingGoal(null);
          setDialogInitialValue(null);
        }}
        onSubmit={(values) => saveMutation.mutate(values)}
      />

      <ContributionDialog
        open={Boolean(contributionGoal)}
        goal={contributionGoal}
        accounts={accountsQuery.data ?? []}
        isSubmitting={contributionMutation.isPending}
        error={contributionError}
        onClose={() => {
          setContributionGoal(null);
          setContributionError(null);
        }}
        onSubmit={(values) => contributionMutation.mutate(values)}
      />

      <GoalDetailsDialog
        open={detailsGoalId !== null}
        goal={detailsQuery.data}
        isLoading={detailsQuery.isLoading}
        error={detailsQuery.error}
        onClose={() => setDetailsGoalId(null)}
        onAddContribution={(goal) => setContributionGoal(goal)}
        onDeleteContribution={(goal, contribution) =>
          setDeletingContribution({ goal, contribution })
        }
      />

      <ConfirmDialog
        open={Boolean(deletingGoal)}
        title="Delete Goal"
        description={`Delete ${deletingGoal?.name ?? "this goal"}?`}
        isBusy={deleteMutation.isPending}
        onCancel={() => setDeletingGoal(null)}
        onConfirm={() => {
          if (deletingGoal) {
            deleteMutation.mutate(deletingGoal.id);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingContribution)}
        title="Delete Contribution"
        description={`Delete contribution ${deletingContribution?.contribution.id ?? ""}?`}
        isBusy={deleteContributionMutation.isPending}
        onCancel={() => setDeletingContribution(null)}
        onConfirm={() => {
          if (deletingContribution) {
            deleteContributionMutation.mutate({
              goalId: deletingContribution.goal.id,
              contributionId: deletingContribution.contribution.id
            });
          }
        }}
      />
    </>
  );
}
