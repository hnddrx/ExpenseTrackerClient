import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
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
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ContextualDialog } from "../components/ContextualDialog";
import { PageHeader } from "../components/PageHeader";
import { ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { budgetService } from "../services/budgetService";
import type { BudgetForecastCategoryDto, BudgetForecastMonthDto } from "../types/budget";
import { formatCurrency, formatPercent, getApiErrorMessage } from "../utils/formatters";

type BudgetEditorTarget = {
  year: number;
  month: number;
  monthName: string;
  category: BudgetForecastCategoryDto;
};

type SaveBudgetInput = {
  target: BudgetEditorTarget;
  amount: number;
};

function riskColor(risk: string) {
  const value = risk.toLowerCase();
  if (value.includes("high") || value.includes("critical")) return "error" as const;
  if (value.includes("medium") || value.includes("warning")) return "warning" as const;
  return "success" as const;
}

export function BudgetForecastPage() {
  const queryClient = useQueryClient();
  const [months, setMonths] = useState(3);
  const [historyMonths, setHistoryMonths] = useState(3);
  const [safetyBuffer, setSafetyBuffer] = useState(10);
  const [budgetEditor, setBudgetEditor] = useState<BudgetEditorTarget | null>(null);
  const [budgetAmount, setBudgetAmount] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const forecastQuery = useQuery({
    queryKey: ["budgets", "forecast", months, historyMonths, safetyBuffer],
    queryFn: () => budgetService.getForecast(months, historyMonths, safetyBuffer)
  });

  const saveBudgetMutation = useMutation({
    mutationFn: ({ target, amount }: SaveBudgetInput) => {
      if (target.category.budgetId !== null) {
        return budgetService.updateBudget(target.category.budgetId, { amount });
      }

      return budgetService.createBudget({
        categoryId: target.category.categoryId,
        year: target.year,
        month: target.month,
        amount
      });
    },
    onSuccess: async (_, { target }) => {
      const action = target.category.budgetId === null ? "created" : "updated";
      setSuccessMessage(
        `${target.category.category} budget for ${target.monthName} ${target.year} was ${action}.`
      );
      setBudgetEditor(null);
      setBudgetAmount("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      ]);
    }
  });

  const openBudgetEditor = (
    month: BudgetForecastMonthDto,
    category: BudgetForecastCategoryDto
  ) => {
    const suggestedAmount =
      category.budgetId === null ? category.recommendedBudget : category.plannedBudget;

    saveBudgetMutation.reset();
    setSuccessMessage(null);
    setBudgetAmount(suggestedAmount > 0 ? suggestedAmount.toFixed(2) : "");
    setBudgetEditor({
      year: month.year,
      month: month.month,
      monthName: month.monthName,
      category
    });
  };

  const closeBudgetEditor = () => {
    if (saveBudgetMutation.isPending) {
      return;
    }

    saveBudgetMutation.reset();
    setBudgetEditor(null);
    setBudgetAmount("");
  };

  const parsedBudgetAmount = Number(budgetAmount);
  const isBudgetAmountValid =
    budgetAmount.trim().length > 0 &&
    Number.isFinite(parsedBudgetAmount) &&
    parsedBudgetAmount > 0 &&
    parsedBudgetAmount <= 999999999;

  return (
    <Box>
      <PageHeader
        title="Budget forecast"
        eyebrow="Project income, expenses, and category risk for the next 3–12 months"
        action={
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Forecast</InputLabel>
              <Select value={months} label="Forecast" onChange={(event) => setMonths(Number(event.target.value))}>
                <MenuItem value={3}>3 months</MenuItem>
                <MenuItem value={6}>6 months</MenuItem>
                <MenuItem value={12}>12 months</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>History</InputLabel>
              <Select value={historyMonths} label="History" onChange={(event) => setHistoryMonths(Number(event.target.value))}>
                <MenuItem value={1}>1 month</MenuItem>
                <MenuItem value={3}>3 months</MenuItem>
                <MenuItem value={6}>6 months</MenuItem>
                <MenuItem value={12}>12 months</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Safety buffer</InputLabel>
              <Select value={safetyBuffer} label="Safety buffer" onChange={(event) => setSafetyBuffer(Number(event.target.value))}>
                <MenuItem value={0}>0%</MenuItem>
                <MenuItem value={5}>5%</MenuItem>
                <MenuItem value={10}>10%</MenuItem>
                <MenuItem value={20}>20%</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        }
      />

      {forecastQuery.isLoading ? (
        <LoadingState label="Calculating forecast" />
      ) : forecastQuery.error ? (
        <ErrorState error={forecastQuery.error} />
      ) : forecastQuery.data ? (
        <Stack spacing={2.5}>
          {successMessage && (
            <Alert severity="success" onClose={() => setSuccessMessage(null)}>
              {successMessage}
            </Alert>
          )}

          {forecastQuery.data.warnings.map((warning) => (
            <Alert key={warning} severity="warning">{warning}</Alert>
          ))}

          <Alert severity="info" icon={<TrendingUpRoundedIcon />}>
            {forecastQuery.data.methodology}
          </Alert>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 2
            }}
          >
            {forecastQuery.data.months.map((month) => (
              <SectionCard
                key={`${month.year}-${month.month}`}
                title={`${month.monthName} ${month.year}`}
                action={<Chip label={month.riskLevel} color={riskColor(month.riskLevel)} size="small" />}
              >
                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">Forecast income</Typography>
                    <Typography fontWeight={850} color="success.main">{formatCurrency(month.forecastIncome)}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">Forecast expense</Typography>
                    <Typography fontWeight={850} color="error.main">{formatCurrency(month.forecastExpense)}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">Recommended budget</Typography>
                    <Typography fontWeight={850}>{formatCurrency(month.recommendedBudget)}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">Projected cash flow</Typography>
                    <Typography
                      fontWeight={900}
                      color={month.projectedNetCashFlow >= 0 ? "success.main" : "error.main"}
                    >
                      {formatCurrency(month.projectedNetCashFlow)}
                    </Typography>
                  </Stack>
                  {month.budgetUtilizationPercent !== null && (
                    <Box>
                      <Stack direction="row" justifyContent="space-between" mb={0.5}>
                        <Typography variant="caption" color="text.secondary">Budget utilization</Typography>
                        <Typography variant="caption" fontWeight={800}>{formatPercent(month.budgetUtilizationPercent)}</Typography>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={Math.min(month.budgetUtilizationPercent, 100)}
                        color={month.budgetUtilizationPercent > 100 ? "error" : "primary"}
                        sx={{ height: 8, borderRadius: 999 }}
                      />
                    </Box>
                  )}
                </Stack>
              </SectionCard>
            ))}
          </Box>

          {forecastQuery.data.months.map((month) => (
            <SectionCard
              key={`categories-${month.year}-${month.month}`}
              title={`${month.monthName} category forecast`}
              subtitle="Compare the forecast with your saved budget, then create or adjust it here without leaving this page."
            >
              <Box className="responsive-table-shell" sx={{ overflowX: "auto" }}>
                <Table size="small" className="mobile-card-table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Category</TableCell>
                      <TableCell align="right">Average</TableCell>
                      <TableCell align="right">Recurring</TableCell>
                      <TableCell align="right">Forecast</TableCell>
                      <TableCell align="right">Saved budget</TableCell>
                      <TableCell align="right">Recommended</TableCell>
                      <TableCell>Risk</TableCell>
                      <TableCell align="right">Budget action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {month.categories.map((category) => (
                      <TableRow key={category.categoryId} hover>
                        <TableCell data-label="Category" data-mobile="primary">
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: category.color }} />
                            <Typography variant="body2" fontWeight={800}>{category.category}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell data-label="Average" align="right">{formatCurrency(category.historicalAverageExpense)}</TableCell>
                        <TableCell data-label="Recurring" align="right">{formatCurrency(category.recurringCommittedExpense)}</TableCell>
                        <TableCell data-label="Forecast" data-mobile="amount" align="right">{formatCurrency(category.forecastExpense)}</TableCell>
                        <TableCell data-label="Saved budget" align="right">
                          {category.budgetId === null ? (
                            <Typography variant="body2" color="text.secondary">
                              Not set
                            </Typography>
                          ) : (
                            <Stack spacing={0.25} alignItems="flex-end">
                              <Typography variant="body2" fontWeight={800}>
                                {formatCurrency(category.plannedBudget)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {category.budgetSource}
                              </Typography>
                            </Stack>
                          )}
                        </TableCell>
                        <TableCell data-label="Recommended" align="right">{formatCurrency(category.recommendedBudget)}</TableCell>
                        <TableCell data-label="Risk"><Chip size="small" label={category.riskLevel} color={riskColor(category.riskLevel)} /></TableCell>
                        <TableCell data-label="Budget action" data-mobile="actions" align="right">
                          <Tooltip
                            title={category.budgetId === null ? "Create budget" : "Edit budget"}
                          >
                            <IconButton
                              size="small"
                              color="primary"
                              aria-label={`${category.budgetId === null ? "Create" : "Edit"} ${category.category} budget for ${month.monthName} ${month.year}`}
                              onClick={() => openBudgetEditor(month, category)}
                            >
                              {category.budgetId === null ? (
                                <AddRoundedIcon fontSize="small" />
                              ) : (
                                <EditRoundedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </SectionCard>
          ))}
        </Stack>
      ) : null}

      <ContextualDialog
        open={Boolean(budgetEditor)}
        onClose={closeBudgetEditor}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          {budgetEditor?.category.budgetId === null ? "Create Budget" : "Edit Budget"}
        </DialogTitle>
        <DialogContent>
          {budgetEditor && (
            <Stack spacing={2.25} sx={{ pt: 1 }}>
              <Box>
                <Typography fontWeight={850}>{budgetEditor.category.category}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {budgetEditor.monthName} {budgetEditor.year}
                </Typography>
              </Box>

              <Alert severity="info">
                Forecast expense: {formatCurrency(budgetEditor.category.forecastExpense)}. Recommended
                budget: {formatCurrency(budgetEditor.category.recommendedBudget)}.
              </Alert>

              {saveBudgetMutation.error && (
                <Alert severity="error">{getApiErrorMessage(saveBudgetMutation.error)}</Alert>
              )}

              <TextField
                autoFocus
                fullWidth
                required
                label="Budget amount"
                type="number"
                value={budgetAmount}
                onChange={(event) => setBudgetAmount(event.target.value)}
                inputProps={{ min: 0.01, max: 999999999, step: 0.01 }}
                error={budgetAmount.length > 0 && !isBudgetAmountValid}
                helperText={
                  budgetAmount.length > 0 && !isBudgetAmountValid
                    ? "Enter an amount greater than zero."
                    : "You can use the recommendation or enter your own amount."
                }
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closeBudgetEditor} disabled={saveBudgetMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            disabled={!budgetEditor || !isBudgetAmountValid || saveBudgetMutation.isPending}
            onClick={() => {
              if (budgetEditor && isBudgetAmountValid) {
                saveBudgetMutation.mutate({
                  target: budgetEditor,
                  amount: parsedBudgetAmount
                });
              }
            }}
          >
            {saveBudgetMutation.isPending ? "Saving" : "Save Budget"}
          </Button>
        </DialogActions>
      </ContextualDialog>
    </Box>
  );
}
