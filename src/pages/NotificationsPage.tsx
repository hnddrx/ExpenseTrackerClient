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
import { useMemo, useState } from "react";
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

function getSafeActionUrl(actionUrl: string | null) {
  if (!actionUrl?.startsWith("/") || actionUrl.startsWith("//")) {
    return null;
  }

  return actionUrl;
}

export function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const notificationsQuery = useQuery({
    queryKey: ["notifications", "all"],
    queryFn: () => notificationService.getAll(false),
    refetchOnWindowFocus: true
  });

  const notifications = useMemo(
    () =>
      [...(notificationsQuery.data ?? [])]
        .filter((notification) => !unreadOnly || !notification.isRead)
        .sort((a, b) => new Date(b.occurredAt).valueOf() - new Date(a.occurredAt).valueOf()),
    [notificationsQuery.data, unreadOnly]
  );
  const summary = useMemo(() => {
    const all = notificationsQuery.data ?? [];
    return {
      totalCount: all.length,
      unreadCount: all.filter((item) => !item.isRead).length,
      highPriorityUnreadCount: all.filter((item) => !item.isRead && item.priority >= 3).length,
      criticalUnreadCount: all.filter((item) => !item.isRead && item.priority === 4).length
    };
  }, [notificationsQuery.data]);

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
    mutationFn: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["accounts"] }),
        queryClient.invalidateQueries({ queryKey: ["budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["recurring-transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["financial-goals"] })
      ]);
      return notificationService.generate();
    },
    onSuccess: async ({ generatedCount, skippedCount }) => {
      setMessage(
        generatedCount > 0
          ? `${generatedCount} current alert(s) added. ${skippedCount} unchanged alert(s) were skipped.`
          : "Notifications are already aligned with the latest available module data."
      );
      await refresh();
    }
  });

  const openNotification = async (id: number, isRead: boolean, actionUrl: string | null) => {
    if (!isRead) {
      await markReadMutation.mutateAsync(id);
    }

    const safeActionUrl = getSafeActionUrl(actionUrl);
    if (safeActionUrl) {
      navigate(safeActionUrl);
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
        eyebrow="Current alerts generated from budgets, recurring payments, goals, and accounts"
        action={
          <Button
            variant="contained"
            startIcon={<AutoAwesomeRoundedIcon />}
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            {generateMutation.isPending ? "Syncing" : "Sync alerts"}
          </Button>
        }
      />

      <Stack spacing={2.5}>
        {message && <Alert severity="success" onClose={() => setMessage(null)}>{message}</Alert>}
        {mutationError && <Alert severity="error">{getApiErrorMessage(mutationError)}</Alert>}

        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
          <Chip
            icon={<NotificationsRoundedIcon />}
            label={`${summary.unreadCount} unread`}
            color={summary.unreadCount > 0 ? "primary" : "default"}
          />
          <Chip label={`${summary.highPriorityUnreadCount} high priority`} />
          <Chip
            label={`${summary.criticalUnreadCount} critical`}
            color={summary.criticalUnreadCount > 0 ? "error" : "default"}
          />
        </Stack>

        <SectionCard
          title="Notification inbox"
          subtitle={`${summary.totalCount} total notifications · counts are derived from this exact inbox`}
          action={
            <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" justifyContent="flex-end">
              <FormControlLabel
                control={
                  <Switch
                    checked={unreadOnly}
                    onChange={(event) => setUnreadOnly(event.target.checked)}
                  />
                }
                label="Unread only"
                sx={{ mr: 0 }}
              />
              <Button
                size="small"
                startIcon={<DoneAllRoundedIcon />}
                onClick={() => markAllMutation.mutate()}
                disabled={markAllMutation.isPending || summary.unreadCount === 0}
              >
                Mark all read
              </Button>
              <Button
                size="small"
                color="error"
                startIcon={<DeleteOutlineRoundedIcon />}
                onClick={() => deleteReadMutation.mutate()}
                disabled={deleteReadMutation.isPending || summary.totalCount === summary.unreadCount}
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
          ) : notifications.length ? (
            <Stack divider={<Divider flexItem />}>
              {notifications.map((notification) => {
                const safeActionUrl = getSafeActionUrl(notification.actionUrl);

                return (
                  <Stack
                    key={notification.id}
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", sm: "flex-start" }}
                    sx={{
                      py: 2,
                      px: { xs: 0.5, sm: 1.5 },
                      borderRadius: 2,
                      bgcolor: notification.isRead ? "transparent" : "action.hover"
                    }}
                  >
                    <Box flex={1} minWidth={0}>
                      <Stack direction="row" spacing={0.75} alignItems="center" useFlexGap flexWrap="wrap">
                        <Typography fontWeight={notification.isRead ? 750 : 900}>
                          {notification.title}
                        </Typography>
                        <Chip
                          size="small"
                          label={priorityLabels[notification.priority]}
                          color={priorityColor(notification.priority)}
                        />
                        {!notification.isRead && <Chip size="small" label="New" color="primary" />}
                        {notification.referenceType && (
                          <Chip size="small" variant="outlined" label={notification.referenceType} />
                        )}
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.6 }}>
                        {notification.message}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                        {formatDate(notification.occurredAt)}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={0.75} justifyContent={{ xs: "flex-end", sm: "flex-start" }}>
                      {(!notification.isRead || safeActionUrl) && (
                        <Button
                          size="small"
                          onClick={() => openNotification(
                            notification.id,
                            notification.isRead,
                            safeActionUrl
                          )}
                        >
                          {safeActionUrl ? "Open current data" : "Mark read"}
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
                );
              })}
            </Stack>
          ) : (
            <EmptyState title={unreadOnly ? "No unread notifications." : "No notifications yet."} />
          )}
        </SectionCard>
      </Stack>
    </Box>
  );
}
