import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import type { BudgetDto } from "../types/budget";
import { TransactionType } from "../types/transaction";
import { formatCurrency } from "../utils/formatters";

type CategoryBudgetSummaryProps = {
  budgets: BudgetDto[];
  categoryId: number;
  date: string;
  transactionType: TransactionType;
  transactionAmount?: number;
  recurring?: boolean;
};

export function CategoryBudgetSummary({
  budgets,
  categoryId,
  date,
  transactionType,
  transactionAmount = 0,
  recurring = false
}: CategoryBudgetSummaryProps) {
  const selectedDate = dayjs(date);

  if (
    transactionType !== TransactionType.Expense ||
    categoryId <= 0 ||
    !selectedDate.isValid()
  ) {
    return null;
  }

  const selectedBudget = budgets.find(
    (budget) =>
      budget.categoryId === categoryId &&
      budget.year === selectedDate.year() &&
      budget.month === selectedDate.month() + 1
  );
  const periodLabel = selectedDate.format("MMMM YYYY");

  if (!selectedBudget) {
    return (
      <Box
        role="status"
        sx={(theme) => ({
          border: `1px dashed ${theme.palette.divider}`,
          borderRadius: 2,
          px: 2,
          py: 1.5,
          bgcolor: "action.hover"
        })}
      >
        <Typography variant="body2" fontWeight={750}>
          No budget for {periodLabel}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          This category does not have a budget for the selected period.
        </Typography>
      </Box>
    );
  }

  const amountExceedsBudget = transactionAmount > selectedBudget.amount + 0.005;

  return (
    <Box
      role="status"
      sx={(theme) => ({
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        px: 2,
        py: 1.5,
        bgcolor: "action.hover"
      })}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <SavingsRoundedIcon color="primary" sx={{ mt: 0.25 }} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={0.75}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                {selectedBudget.category} budget · {periodLabel}
              </Typography>
              <Typography variant="h6" fontWeight={900} lineHeight={1.25}>
                {formatCurrency(selectedBudget.amount)}
              </Typography>
            </Box>
            {amountExceedsBudget && (
              <Chip size="small" color="warning" variant="outlined" label="Amount exceeds budget" />
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary">
            {recurring
              ? "Each generated expense will be counted against this category's monthly budget."
              : "This expense will be counted against this category budget."}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}
