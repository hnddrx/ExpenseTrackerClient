import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { reportService } from "../services/reportService";
import type { CalendarExpenseTransactionDto } from "../types/report";
import { formatCurrency, formatDate } from "../utils/formatters";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function ExpenseCalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [selectedTransaction, setSelectedTransaction] =
    useState<CalendarExpenseTransactionDto | null>(null);
  const calendarQuery = useQuery({
    queryKey: ["reports", "expense-calendar", year, month],
    queryFn: () => reportService.getExpenseCalendar(year, month)
  });

  const changeMonth = (direction: -1 | 1) => {
    const next = new Date(year, month - 1 + direction, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
  };

  const firstWeekday = new Date(year, month - 1, 1).getDay();

  return (
    <Box>
      <PageHeader
        title="Expense calendar"
        eyebrow="Review daily spending and transaction details without leaving the calendar"
        action={
          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Previous month">
              <IconButton onClick={() => changeMonth(-1)}><ChevronLeftRoundedIcon /></IconButton>
            </Tooltip>
            <Typography fontWeight={850} minWidth={150} textAlign="center">
              {calendarQuery.data?.monthName ?? new Date(year, month - 1).toLocaleString(undefined, { month: "long" })} {year}
            </Typography>
            <Tooltip title="Next month">
              <IconButton onClick={() => changeMonth(1)}><ChevronRightRoundedIcon /></IconButton>
            </Tooltip>
          </Stack>
        }
      />

      {calendarQuery.isLoading ? (
        <LoadingState label="Loading expense calendar" />
      ) : calendarQuery.error ? (
        <ErrorState error={calendarQuery.error} />
      ) : calendarQuery.data ? (
        <Stack spacing={2.5}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 1.5
            }}
          >
            {[
              ["Monthly expense", formatCurrency(calendarQuery.data.totalExpense)],
              ["Transactions", String(calendarQuery.data.transactionCount)],
              ["Spending days", String(calendarQuery.data.spendingDays)],
              ["Average / spending day", formatCurrency(calendarQuery.data.averagePerSpendingDay)],
              ["Largest daily expense", formatCurrency(calendarQuery.data.largestDailyExpense)]
            ].map(([label, value]) => (
              <Stack key={label} sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={750}>{label}</Typography>
                <Typography variant="h6" fontWeight={900}>{value}</Typography>
              </Stack>
            ))}
          </Box>

          <SectionCard
            title={`${calendarQuery.data.monthName} ${calendarQuery.data.year}`}
            subtitle="Select any expense to view its details here. Close the dialog to continue reviewing the calendar."
          >
            <Box sx={{ overflowX: "auto", pb: 1 }}>
              <Box sx={{ minWidth: 980 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1 }}>
                  {weekdays.map((weekday) => (
                    <Typography key={weekday} variant="caption" color="text.secondary" fontWeight={850} textAlign="center" py={1}>
                      {weekday}
                    </Typography>
                  ))}
                  {Array.from({ length: firstWeekday }, (_, index) => (
                    <Box key={`empty-${index}`} />
                  ))}
                  {calendarQuery.data.days.map((day) => (
                    <Stack
                      key={day.date}
                      spacing={1}
                      sx={{
                        minHeight: 160,
                        p: 1.25,
                        border: 1,
                        borderColor: day.isToday ? "primary.main" : "divider",
                        borderRadius: 2,
                        bgcolor: day.isToday ? "action.hover" : "background.paper"
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography fontWeight={day.isToday ? 900 : 750}>{day.day}</Typography>
                        {day.hasSpending && <Chip size="small" label={formatCurrency(day.totalExpense)} color="error" variant="outlined" />}
                      </Stack>
                      <Stack spacing={0.75} sx={{ maxHeight: 112, overflowY: "auto" }}>
                        {(day.transactions ?? []).map((transaction) => (
                          <ButtonBase
                            key={transaction.id}
                            aria-label={`View ${transaction.category} expense of ${formatCurrency(transaction.amount)}`}
                            onClick={() => setSelectedTransaction(transaction)}
                            sx={{
                              display: "block",
                              width: "100%",
                              textAlign: "left",
                              p: 0.75,
                              borderRadius: 1.5,
                              bgcolor: "action.hover",
                              borderLeft: 3,
                              borderLeftColor: transaction.color
                            }}
                          >
                            <Typography variant="caption" fontWeight={850} display="block" noWrap>
                              {transaction.category} · {formatCurrency(transaction.amount)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block" noWrap>
                              {transaction.notes || transaction.account || `Transaction #${transaction.id}`}
                            </Typography>
                          </ButtonBase>
                        ))}
                      </Stack>
                    </Stack>
                  ))}
                </Box>
              </Box>
            </Box>
          </SectionCard>
        </Stack>
      ) : null}

      <Dialog
        open={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Typography variant="h6" component="div" fontWeight={900}>
              Transaction details
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Read-only expense information
            </Typography>
          </Box>
          <Tooltip title="Close transaction details">
            <IconButton
              aria-label="Close transaction details"
              onClick={() => setSelectedTransaction(null)}
              size="small"
            >
              <CloseRoundedIcon />
            </IconButton>
          </Tooltip>
        </DialogTitle>

        <DialogContent dividers>
          {selectedTransaction && (
            <Stack spacing={3}>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", sm: "center" }}
                gap={2}
              >
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 11,
                        height: 11,
                        borderRadius: "50%",
                        bgcolor: selectedTransaction.color
                      }}
                    />
                    <Typography fontWeight={900}>{selectedTransaction.category}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Chip label="Expense" color="error" size="small" variant="outlined" />
                    {selectedTransaction.isRecurring && (
                      <Chip label="Recurring" size="small" variant="outlined" />
                    )}
                  </Stack>
                </Stack>
                <Typography variant="h4" fontWeight={900} color="error.main">
                  {formatCurrency(selectedTransaction.amount)}
                </Typography>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
                  gap: 2
                }}
              >
                {[
                  ["Date", formatDate(selectedTransaction.date)],
                  ["Account", selectedTransaction.account || "No account"],
                  ["Category", selectedTransaction.category],
                  ["Transaction ID", `#${selectedTransaction.id}`]
                ].map(([label, value]) => (
                  <Box
                    key={label}
                    sx={{ p: 1.75, borderRadius: 2, bgcolor: "action.hover" }}
                  >
                    <Typography variant="caption" color="text.secondary" fontWeight={750}>
                      {label}
                    </Typography>
                    <Typography fontWeight={800} sx={{ mt: 0.25 }}>
                      {value}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={750}>
                  Notes
                </Typography>
                <Typography
                  sx={{
                    mt: 0.75,
                    p: 1.75,
                    minHeight: 72,
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                    whiteSpace: "pre-wrap"
                  }}
                >
                  {selectedTransaction.notes || "No notes added."}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="contained" onClick={() => setSelectedTransaction(null)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
