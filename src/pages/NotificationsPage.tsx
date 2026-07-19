import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../components/QueryState";
import { SectionCard } from "../components/SectionCard";
import { notificationService } from "../services/notificationService";
import type { NotificationPriority } from "../types/notification";
import { formatDate, getApiErrorMessage } from "../utils/formatters";

const priorityLabels: Record<NotificationPriority, string> = {
  1: "Low",
  2: "Normal",
  3: "High",
  4: "Critical"
};

function priorityColor(priority: NotificationPriority) {
  if (priority === 4) return "error" as const;
  if (priority === 3) return "warning" as const;
  if (priority === 2) return "info" as const;
  return "default" as const;
}

export function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const notificationsQuery = useQuery({
    queryKey: ["notifications", unreadOnly],
    queryFn: () => notificationService.getAll(unreadOnly)
  });
  const summaryQuery = useQuery({
    queryKey: ["notifications", "summary"],
    queryFn: notificationService.getSummary
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const markReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: refresh
  });
  const markAllMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: async ({ updatedCount }) => {
      setMessage(`${updatedCount} notification(s) marked as read.`);
      await refresh();
    }
  });
  const deleteMutation = useMutation({
    mutationFn: notificationService.delete,
    onSuccess: refresh
  });
  const deleteReadMutation = useMutation({
    mutationFn: notificationService.deleteRead,
    onSuccess: async ({ deletedCount }) => {
      setMessage(`${deletedCount} read notification(s) removed.`);
      await refresh();
    }
  });
  const generateMutation = useMutation({
    mutationFn: notificationService.generate,
    onSuccess: async ({ generatedCount }) => {
      setMessage(`${generatedCount} new notification(s) generated.`);
      await refresh();
    }
  });

  const openNotification = async (id: number, isRead: boolean, actionUrl: string | null) => {
    if (!isRead) {
      await markReadMutation.mutateAsync(id);
    }

    if (actionUrl?.startsWith("/")) {
      navigate(actionUrl);
    }
  };

  const mutationError =
    markReadMutation.error ||
    markAllMutation.error ||
    deleteMutation.error ||
    deleteReadMutation.error ||
    generateMutation.error;

  return (
    <Box>
      <PageHeader
        title="Notifications"
        eyebrow="Budget, recurring payment, goal, and account alerts"
        action={
          <Button
            variant="contained"
            startIcon={<AutoAwesomeRoundedIcon />}
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            Check for alerts
          </Button>
        }
      />

      <Stack spacing={2.5}>
        {message && <Alert severity="success" onClose={() => setMessage(null)}>{message}</Alert>}
        {mutationError && <Alert severity="error">{getApiErrorMessage(mutationError)}</Alert>}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
          <Chip
            icon={<NotificationsRoundedIcon />}
            label={`${summaryQuery.data?.unreadCount ?? 0} unread`}
            color={(summaryQuery.data?.unreadCount ?? 0) > 0 ? "primary" : "default"}
          />
          <Chip label={`${summaryQuery.data?.highPriorityUnreadCount ?? 0} high priority`} />
          <Chip
            label={`${summaryQuery.data?.criticalUnreadCount ?? 0} critical`}
            color={(summaryQuery.data?.criticalUnreadCount ?? 0) > 0 ? "error" : "default"}
          />
        </Stack>

        <SectionCard
          title="Notification inbox"
          subtitle={`${summaryQuery.data?.totalCount ?? 0} total notifications`}
          action={
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <FormControlLabel
                control={
                  <Switch
                    checked={unreadOnly}
                    onChange={(event) => setUnreadOnly(event.target.checked)}
                  />
                }
                label="Unread only"
              />
              <Button
                size="small"
                startIcon={<DoneAllRoundedIcon />}
                onClick={() => markAllMutation.mutate()}
                disabled={markAllMutation.isPending}
              >
                Mark all read
              </Button>
              <Button
                size="small"
                color="error"
                startIcon={<DeleteOutlineRoundedIcon />}
                onClick={() => deleteReadMutation.mutate()}
                disabled={deleteReadMutation.isPending}
              >
                Delete read
              </Button>
            </Stack>
          }
        >
          {notificationsQuery.isLoading ? (
            <LoadingState label="Loading notifications" />
          ) : notificationsQuery.error ? (
            <ErrorState error={notificationsQuery.error} />
          ) : notificationsQuery.data?.length ? (
            <Stack divider={<Divider flexItem />}>
              {notificationsQuery.data.map((notification) => (
                <Stack
                  key={notification.id}
                  direction={{ xs: "column", sm: "row" }}
                  spacing={2}
                  alignItems={{ xs: "stretch", sm: "flex-start" }}
                  sx={{
                    py: 2,
                    px: 1.5,
                    borderRadius: 2,
                    bgcolor: notification.isRead ? "transparent" : "action.hover"
                  }}
                >
                  <Box flex={1} minWidth={0}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                      <Typography fontWeight={notification.isRead ? 750 : 900}>
                        {notification.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={priorityLabels[notification.priority]}
                        color={priorityColor(notification.priority)}
                      />
                      {!notification.isRead && <Chip size="small" label="New" color="primary" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                      {formatDate(notification.occurredAt)}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    {(!notification.isRead || notification.actionUrl) && (
                      <Button
                        size="small"
                        onClick={() => openNotification(
                          notification.id,
                          notification.isRead,
                          notification.actionUrl
                        )}
                      >
                        {notification.actionUrl ? "Open" : "Mark read"}
                      </Button>
                    )}
                    <IconButton
                      size="small"
                      aria-label={`Delete ${notification.title}`}
                      onClick={() => deleteMutation.mutate(notification.id)}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
              ))}
            </Stack>
          ) : (
            <EmptyState title={unreadOnly ? "No unread notifications." : "No notifications yet."} />
          )}
        </SectionCard>
      </Stack>
    </Box>
  );
}
