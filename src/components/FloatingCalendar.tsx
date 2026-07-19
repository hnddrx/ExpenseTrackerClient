import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Fab from "@mui/material/Fab";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo, useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { recurringTransactionService } from "../services/recurringTransactionService";
import { transactionService } from "../services/transactionService";
import { TransactionType } from "../types/transaction";
import { formatCurrency } from "../utils/formatters";

const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

function buildCalendarDays(month: Dayjs) {
  const firstDay = month.startOf("month");
  const gridStart = firstDay.subtract(firstDay.day(), "day");
  return Array.from({ length: 42 }, (_, index) => gridStart.add(index, "day"));
}

export function FloatingCalendar() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [visibleMonth, setVisibleMonth] = useState(dayjs().startOf("month"));
  const [selectedDate, setSelectedDate] = useState(dayjs().startOf("day"));
  const navigate = useNavigate();
  const theme = useTheme();

  const transactionsQuery = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionService.getTransactions,
    enabled: Boolean(anchorEl)
  });
  const recurringQuery = useQuery({
    queryKey: ["recurring-transactions", "upcoming", 60],
    queryFn: () => recurringTransactionService.getUpcoming(60),
    enabled: Boolean(anchorEl),
    retry: false
  });

  const calendarDays = useMemo(() => buildCalendarDays(visibleMonth), [visibleMonth]);
  const transactionDates = useMemo(
    () => new Set((transactionsQuery.data ?? []).map((item) => dayjs(item.date).format("YYYY-MM-DD"))),
    [transactionsQuery.data]
  );
  const recurringDates = useMemo(
    () => new Set((recurringQuery.data ?? []).map((item) => dayjs(item.nextRunDate).format("YYYY-MM-DD"))),
    [recurringQuery.data]
  );
  const selectedTransactions = useMemo(
    () =>
      (transactionsQuery.data ?? []).filter(
        (item) => dayjs(item.date).format("YYYY-MM-DD") === selectedDate.format("YYYY-MM-DD")
      ),
    [selectedDate, transactionsQuery.data]
  );
  const selectedRecurring = useMemo(
    () =>
      (recurringQuery.data ?? []).filter(
        (item) => dayjs(item.nextRunDate).format("YYYY-MM-DD") === selectedDate.format("YYYY-MM-DD")
      ),
    [recurringQuery.data, selectedDate]
  );

  const handleOpen = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const close = () => setAnchorEl(null);

  return (
    <>
      <Tooltip title="Open quick calendar">
        <Fab
          size="medium"
          color="primary"
          aria-label="Open floating calendar"
          onClick={handleOpen}
          sx={{
            position: "fixed",
            left: { xs: 16, sm: 24, md: "auto" },
            right: { md: 24 },
            bottom: { xs: "calc(92px + env(safe-area-inset-bottom))", md: 88 },
            zIndex: (muiTheme) => muiTheme.zIndex.appBar + 3,
            boxShadow: "0 14px 34px rgba(20, 55, 45, 0.24)"
          }}
        >
          <CalendarMonthRoundedIcon />
        </Fab>
      </Tooltip>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: "calc(100vw - 24px)", sm: 390 },
              maxHeight: "min(640px, calc(100vh - 32px))",
              p: 2,
              border: 1,
              borderColor: "divider",
              overflow: "auto"
            }
          }
        }}
      >
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography fontWeight={900}>Quick calendar</Typography>
              <Typography variant="caption" color="text.secondary">
                Transactions and upcoming recurring items
              </Typography>
            </Box>
            <Button
              size="small"
              endIcon={<OpenInNewRoundedIcon />}
              onClick={() => {
                close();
                navigate("/expense-calendar");
              }}
            >
              Full view
            </Button>
          </Stack>

          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <IconButton
              size="small"
              aria-label="Previous month"
              onClick={() => setVisibleMonth((current) => current.subtract(1, "month"))}
            >
              <ChevronLeftRoundedIcon />
            </IconButton>
            <Typography fontWeight={850}>{visibleMonth.format("MMMM YYYY")}</Typography>
            <IconButton
              size="small"
              aria-label="Next month"
              onClick={() => setVisibleMonth((current) => current.add(1, "month"))}
            >
              <ChevronRightRoundedIcon />
            </IconButton>
          </Stack>

          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5 }}>
            {weekDays.map((day, index) => (
              <Typography
                key={`${day}-${index}`}
                variant="caption"
                color="text.secondary"
                textAlign="center"
                fontWeight={850}
              >
                {day}
              </Typography>
            ))}
            {calendarDays.map((date) => {
              const dateKey = date.format("YYYY-MM-DD");
              const selected = date.isSame(selectedDate, "day");
              const inMonth = date.month() === visibleMonth.month();
              const hasTransaction = transactionDates.has(dateKey);
              const hasRecurring = recurringDates.has(dateKey);

              return (
                <Box
                  component="button"
                  type="button"
                  key={dateKey}
                  onClick={() => setSelectedDate(date)}
                  aria-label={date.format("MMMM D, YYYY")}
                  sx={{
                    appearance: "none",
                    border: 0,
                    bgcolor: selected ? "primary.main" : "transparent",
                    color: selected ? "primary.contrastText" : inMonth ? "text.primary" : "text.disabled",
                    borderRadius: 2,
                    minHeight: 40,
                    cursor: "pointer",
                    position: "relative",
                    font: "inherit",
                    fontWeight: selected ? 900 : 700,
                    "&:hover": {
                      bgcolor: selected ? "primary.dark" : "action.hover"
                    }
                  }}
                >
                  {date.date()}
                  {(hasTransaction || hasRecurring) && (
                    <Stack
                      direction="row"
                      spacing={0.35}
                      justifyContent="center"
                      sx={{ position: "absolute", left: 0, right: 0, bottom: 4 }}
                    >
                      {hasTransaction && (
                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: selected ? "common.white" : "primary.main" }} />
                      )}
                      {hasRecurring && (
                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: selected ? "common.white" : "secondary.main" }} />
                      )}
                    </Stack>
                  )}
                </Box>
              );
            })}
          </Box>

          <Box
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              bgcolor: alpha(theme.palette.primary.main, 0.055),
              border: 1,
              borderColor: "divider"
            }}
          >
            <Typography fontWeight={850}>{selectedDate.format("dddd, MMMM D")}</Typography>
            {selectedTransactions.length === 0 && selectedRecurring.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                No recorded or scheduled activity for this date.
              </Typography>
            ) : (
              <Stack spacing={1} sx={{ mt: 1.25 }}>
                {selectedTransactions.slice(0, 4).map((item) => (
                  <Stack key={`transaction-${item.id}`} direction="row" justifyContent="space-between" gap={1}>
                    <Typography variant="body2" noWrap>{item.category}</Typography>
                    <Typography
                      variant="body2"
                      fontWeight={850}
                      color={item.type === TransactionType.Income ? "success.main" : "text.primary"}
                    >
                      {item.type === TransactionType.Income ? "+" : "-"}{formatCurrency(item.amount)}
                    </Typography>
                  </Stack>
                ))}
                {selectedRecurring.slice(0, 4).map((item) => (
                  <Stack key={`recurring-${item.id}`} direction="row" justifyContent="space-between" gap={1}>
                    <Stack direction="row" spacing={0.75} minWidth={0}>
                      <Chip label="Recurring" size="small" variant="outlined" />
                      <Typography variant="body2" noWrap>{item.category}</Typography>
                    </Stack>
                    <Typography variant="body2" fontWeight={850}>{formatCurrency(item.amount)}</Typography>
                  </Stack>
                ))}
              </Stack>
            )}
          </Box>
        </Stack>
      </Popover>
    </>
  );
}
