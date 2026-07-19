import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import TodayRoundedIcon from "@mui/icons-material/TodayRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Chip from "@mui/material/Chip";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { ContextualDialog } from "../components/ContextualDialog";
import { CategoryIcon } from "../components/CategoryIcon";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { reportService } from "../services/reportService";
import type { CalendarExpenseTransactionDto, CalendarSpendingDto } from "../types/report";
import { formatCurrency, formatDate } from "../utils/formatters";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getLocalTodayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function TransactionButton({
  transaction,
  onSelect,
  compact = false
}: {
  transaction: CalendarExpenseTransactionDto;
  onSelect: (transaction: CalendarExpenseTransactionDto) => void;
  compact?: boolean;
}) {
  return (
    <ButtonBase
      aria-label={`View ${transaction.category} expense of ${formatCurrency(transaction.amount)}`}
      onClick={() => onSelect(transaction)}
      sx={{
        display: "block",
        width: "100%",
        textAlign: "left",
        p: compact ? 0.85 : 1.25,
        borderRadius: compact ? 1.5 : 2,
        bgcolor: "action.hover",
        border: 1,
        borderColor: "transparent",
        borderLeft: 3,
        borderLeftColor: transaction.color,
        transition: "background-color 160ms ease, border-color 160ms ease, transform 160ms ease",
        "&:hover": { borderColor: "divider", bgcolor: "action.selected" },
        "&:active": { transform: "scale(0.99)" },
        "&:focus-visible": { outline: "3px solid", outlineColor: "primary.main", outlineOffset: 2 }
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        {!compact && (
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: 2,
              color: transaction.color,
              bgcolor: `${transaction.color}18`
            }}
          >
            <CategoryIcon name={transaction.icon} fontSize="small" />
          </Box>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant={compact ? "caption" : "body2"} fontWeight={850} noWrap>
            {transaction.category}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {transaction.notes || transaction.account || `Transaction #${transaction.id}`}
          </Typography>
        </Box>
        <Typography variant={compact ? "caption" : "body2"} fontWeight={900} color="error.main" whiteSpace="nowrap">
          {formatCurrency(transaction.amount)}
        </Typography>
      </Stack>
    </ButtonBase>
  );
}

export function ExpenseCalendarPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const today = new Date();
  const todayKey = getLocalTodayKey();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedTransaction, setSelectedTransaction] =
    useState<CalendarExpenseTransactionDto | null>(null);

  const calendarQuery = useQuery({
    queryKey: ["reports", "expense-calendar", year, month],
    queryFn: () => reportService.getExpenseCalendar(year, month)
  });

  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const selectedDay = useMemo(
    () => calendarQuery.data?.days.find((day) => day.date === selectedDate) ?? null,
    [calendarQuery.data?.days, selectedDate]
  );

  useEffect(() => {
    const data = calendarQuery.data;
    if (!data) return;

    const todayInVisibleMonth = data.days.find((day) => day.date === todayKey);
    const firstSpendingDay = data.days.find((day) => day.hasSpending);
    const firstDay = data.days[0];
    const selectedStillExists = data.days.some((day) => day.date === selectedDate);

    if (!selectedStillExists) {
      setSelectedDate((todayInVisibleMonth ?? firstSpendingDay ?? firstDay)?.date ?? "");
    }
  }, [calendarQuery.data, selectedDate, todayKey]);

  const changeMonth = (direction: -1 | 1) => {
    const next = new Date(year, month - 1 + direction, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
    setSelectedDate("");
  };

  const goToToday = () => {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth() + 1);
    setSelectedDate(getLocalTodayKey());
  };

  const monthLabel = `${calendarQuery.data?.monthName ?? new Date(year, month - 1).toLocaleString(undefined, { month: "long" })} ${year}`;

  const dayLabel = (day: CalendarSpendingDto) => {
    const date = new Date(`${day.date}T00:00:00`);
    return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  };

  return (
    <Box>
      <PageHeader
        title="Expense calendar"
        eyebrow="Review daily spending and open transaction details from one focused view"
        action={
          <Stack direction="row" spacing={1} alignItems="center" justifyContent={{ xs: "space-between", sm: "flex-end" }}>
            <Tooltip title="Previous month">
              <IconButton aria-label="Previous month" onClick={() => changeMonth(-1)} sx={{ border: 1, borderColor: "divider" }}>
                <ChevronLeftRoundedIcon />
              </IconButton>
            </Tooltip>
            <Stack alignItems="center" sx={{ minWidth: { xs: 0, sm: 170 }, flex: { xs: 1, sm: "initial" } }}>
              <Typography fontWeight={900} textAlign="center" noWrap>{monthLabel}</Typography>
              <Button size="small" startIcon={<TodayRoundedIcon />} onClick={goToToday} sx={{ minHeight: 28, py: 0, px: 1 }}>
                Today
              </Button>
            </Stack>
            <Tooltip title="Next month">
              <IconButton aria-label="Next month" onClick={() => changeMonth(1)} sx={{ border: 1, borderColor: "divider" }}>
                <ChevronRightRoundedIcon />
              </IconButton>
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
              gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(auto-fit, minmax(165px, 1fr))" },
              gap: { xs: 1, sm: 1.5 }
            }}
          >
            {[
              ["Monthly expense", formatCurrency(calendarQuery.data.totalExpense)],
              ["Transactions", String(calendarQuery.data.transactionCount)],
              ["Spending days", String(calendarQuery.data.spendingDays)],
              ["Average / day", formatCurrency(calendarQuery.data.averagePerSpendingDay)],
              ["Largest day", formatCurrency(calendarQuery.data.largestDailyExpense)]
            ].map(([label, value], index) => (
              <Stack
                key={label}
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 2.5,
                  bgcolor: "background.paper",
                  gridColumn: { xs: index === 0 ? "1 / -1" : "auto", sm: "auto" }
                }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={750}>{label}</Typography>
                <Typography variant="h6" fontWeight={900} noWrap>{value}</Typography>
              </Stack>
            ))}
          </Box>

          <SectionCard
            title={monthLabel}
            subtitle="Tap a day to review its spending. Tap a transaction to see complete details."
          >
            {/* Mobile-first compact month and agenda */}
            <Box sx={{ display: { xs: "block", md: "none" } }}>
              <Box
                aria-label={`${monthLabel} calendar`}
                sx={{
                  p: 1,
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 3,
                  bgcolor: "background.paper"
                }}
              >
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", mb: 0.5 }}>
                  {weekdays.map((weekday) => (
                    <Typography key={weekday} variant="caption" color="text.secondary" fontWeight={850} textAlign="center" py={0.75}>
                      {weekday.slice(0, 1)}
                    </Typography>
                  ))}
                  {Array.from({ length: firstWeekday }, (_, index) => <Box key={`mobile-empty-${index}`} />)}
                  {calendarQuery.data.days.map((day) => {
                    const isSelected = day.date === selectedDate;
                    return (
                      <ButtonBase
                        key={day.date}
                        aria-label={`${dayLabel(day)}${day.hasSpending ? `, ${formatCurrency(day.totalExpense)} spent` : ", no spending"}`}
                        aria-pressed={isSelected}
                        onClick={() => setSelectedDate(day.date)}
                        sx={{
                          position: "relative",
                          minWidth: 0,
                          minHeight: 48,
                          m: 0.2,
                          borderRadius: 2,
                          border: 1,
                          borderColor: isSelected ? "primary.main" : day.isToday ? "primary.light" : "transparent",
                          color: isSelected ? "primary.contrastText" : "text.primary",
                          bgcolor: isSelected ? "primary.main" : day.isToday ? "action.hover" : "transparent",
                          "&:focus-visible": { outline: "3px solid", outlineColor: "primary.main", outlineOffset: 1 }
                        }}
                      >
                        <Stack alignItems="center" spacing={0.2}>
                          <Typography variant="body2" fontWeight={day.isToday || isSelected ? 900 : 700}>{day.day}</Typography>
                          <Box
                            sx={{
                              width: day.hasSpending ? 5 : 3,
                              height: day.hasSpending ? 5 : 3,
                              borderRadius: "50%",
                              bgcolor: day.hasSpending ? (isSelected ? "primary.contrastText" : "error.main") : "transparent"
                            }}
                          />
                        </Stack>
                      </ButtonBase>
                    );
                  })}
                </Box>
              </Box>

              <Stack spacing={1.25} sx={{ mt: 2 }}>
                {selectedDay ? (
                  <>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
                      <Box>
                        <Typography variant="h6" fontWeight={900}>{dayLabel(selectedDay)}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {selectedDay.transactionCount === 1 ? "1 transaction" : `${selectedDay.transactionCount} transactions`}
                        </Typography>
                      </Box>
                      {selectedDay.hasSpending && (
                        <Chip label={formatCurrency(selectedDay.totalExpense)} color="error" variant="outlined" sx={{ fontWeight: 900 }} />
                      )}
                    </Stack>

                    {(selectedDay.transactions ?? []).length > 0 ? (
                      <Stack spacing={1}>
                        {(selectedDay.transactions ?? []).map((transaction) => (
                          <TransactionButton key={transaction.id} transaction={transaction} onSelect={setSelectedTransaction} />
                        ))}
                      </Stack>
                    ) : (
                      <Box sx={{ py: 1 }}>
                        <EmptyState title="No expenses on this day" />
                      </Box>
                    )}
                  </>
                ) : (
                  <EmptyState title="Select a day to review spending" />
                )}
              </Stack>
            </Box>

            {/* Full calendar for larger screens */}
            <Box sx={{ display: { xs: "none", md: "block" }, overflowX: "auto", pb: 1 }}>
              <Box sx={{ minWidth: 900 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 1 }}>
                  {weekdays.map((weekday) => (
                    <Typography key={weekday} variant="caption" color="text.secondary" fontWeight={850} textAlign="center" py={1}>
                      {weekday}
                    </Typography>
                  ))}
                  {Array.from({ length: firstWeekday }, (_, index) => <Box key={`empty-${index}`} />)}
                  {calendarQuery.data.days.map((day) => (
                    <Stack
                      key={day.date}
                      spacing={1}
                      sx={{
                        minHeight: 165,
                        p: 1.25,
                        border: 1,
                        borderColor: day.isToday ? "primary.main" : "divider",
                        borderRadius: 2.5,
                        bgcolor: day.isToday ? "action.hover" : "background.paper"
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                        <Typography fontWeight={day.isToday ? 900 : 750}>{day.day}</Typography>
                        {day.hasSpending && (
                          <Typography variant="caption" fontWeight={900} color="error.main" noWrap>
                            {formatCurrency(day.totalExpense)}
                          </Typography>
                        )}
                      </Stack>
                      <Stack spacing={0.75} sx={{ maxHeight: 116, overflowY: "auto", pr: 0.25 }}>
                        {(day.transactions ?? []).map((transaction) => (
                          <TransactionButton key={transaction.id} transaction={transaction} onSelect={setSelectedTransaction} compact />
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

      <ContextualDialog
        open={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        fullWidth
        fullScreen={isMobile}
        maxWidth="sm"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <CalendarMonthRoundedIcon color="primary" />
              <Typography variant="h6" component="div" fontWeight={900}>Transaction details</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">Read-only expense information</Typography>
          </Box>
          <Tooltip title="Close transaction details">
            <IconButton aria-label="Close transaction details" onClick={() => setSelectedTransaction(null)} size="small">
              <CloseRoundedIcon />
            </IconButton>
          </Tooltip>
        </DialogTitle>

        <DialogContent dividers>
          {selectedTransaction && (
            <Stack spacing={3}>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }} gap={2}>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        display: "grid",
                        placeItems: "center",
                        borderRadius: 2,
                        color: selectedTransaction.color,
                        bgcolor: `${selectedTransaction.color}18`
                      }}
                    >
                      <CategoryIcon name={selectedTransaction.icon} />
                    </Box>
                    <Typography fontWeight={900}>{selectedTransaction.category}</Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <Chip label="Expense" color="error" size="small" variant="outlined" />
                    {selectedTransaction.isRecurring && <Chip label="Recurring" size="small" variant="outlined" />}
                  </Stack>
                </Stack>
                <Typography variant="h4" fontWeight={900} color="error.main">
                  {formatCurrency(selectedTransaction.amount)}
                </Typography>
              </Stack>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" }, gap: 1.5 }}>
                {[
                  ["Date", formatDate(selectedTransaction.date)],
                  ["Account", selectedTransaction.account || "No account"],
                  ["Category", selectedTransaction.category],
                  ["Transaction ID", `#${selectedTransaction.id}`]
                ].map(([label, value]) => (
                  <Box key={label} sx={{ p: 1.75, borderRadius: 2, bgcolor: "action.hover" }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={750}>{label}</Typography>
                    <Typography fontWeight={800} sx={{ mt: 0.25 }}>{value}</Typography>
                  </Box>
                ))}
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={750}>Notes</Typography>
                <Typography sx={{ mt: 0.75, p: 1.75, minHeight: 72, border: 1, borderColor: "divider", borderRadius: 2, whiteSpace: "pre-wrap" }}>
                  {selectedTransaction.notes || "No notes added."}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, position: { xs: "sticky", sm: "static" }, bottom: 0, bgcolor: "background.paper" }}>
          <Button fullWidth={isMobile} variant="contained" onClick={() => setSelectedTransaction(null)}>Close</Button>
        </DialogActions>
      </ContextualDialog>
    </Box>
  );
}
