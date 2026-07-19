import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import SmartToyRoundedIcon from "@mui/icons-material/SmartToyRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMemo, useState, type FormEvent, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

type ChatMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
  route?: string;
  routeLabel?: string;
};

const quickPrompts = ["Add an expense", "Open reports", "Install the app", "Change currency", "Upload profile photo"];

function getAssistantReply(message: string): Omit<ChatMessage, "id" | "role"> {
  const value = message.toLowerCase();

  if (value.includes("expense") || value.includes("transaction")) {
    return {
      text: "You can record income or expenses from Transactions. Use the New transaction button and choose the correct account and category.",
      route: "/expenses?new=1",
      routeLabel: "Add transaction"
    };
  }

  if (value.includes("report") || value.includes("chart") || value.includes("export")) {
    return {
      text: "Reports lets you customize visible charts, switch chart types, and export the current report to CSV, Excel, or PDF.",
      route: "/reports",
      routeLabel: "Open reports"
    };
  }

  if (value.includes("install") || value.includes("home screen") || value.includes("mobile app")) {
    return {
      text: "Open Settings and choose Install app. Android browsers can show a native prompt; on iPhone or iPad, Safari will guide you through Add to Home Screen.",
      route: "/settings",
      routeLabel: "Install settings"
    };
  }

  if (value.includes("currency") || value.includes("peso") || value.includes("dollar")) {
    return {
      text: "Currency formatting is controlled in Settings. Changing it updates monetary amounts across the app without changing stored API values.",
      route: "/settings",
      routeLabel: "Currency settings"
    };
  }

  if (value.includes("photo") || value.includes("profile") || value.includes("avatar")) {
    return {
      text: "Open your Profile to upload, replace, or remove your profile photo. Images are stored locally in this browser.",
      route: "/profile",
      routeLabel: "Open profile"
    };
  }

  if (value.includes("budget")) {
    return {
      text: "Budgets help you compare planned spending with actual spending by category and month.",
      route: "/budgets",
      routeLabel: "Open budgets"
    };
  }

  if (value.includes("goal") || value.includes("save")) {
    return {
      text: "Financial Goals tracks targets and contributions so you can monitor how much remains.",
      route: "/financial-goals",
      routeLabel: "Open goals"
    };
  }

  if (value.includes("transfer")) {
    return {
      text: "Use Transfers to move money between your accounts while keeping the movement separate from income and expenses.",
      route: "/transfers",
      routeLabel: "Open transfers"
    };
  }

  return {
    text: "I can help you navigate transactions, reports, budgets, goals, transfers, currency settings, and profile options. Try asking how to add an expense or export a report."
  };
}

export function FinanceChatbot() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hi! I’m your finance assistant. Ask me how to use the app or where to find a feature."
    }
  ]);
  const navigate = useNavigate();
  const nextId = useMemo(() => Math.max(...messages.map((item) => item.id), 0) + 1, [messages]);

  const sendMessage = (rawMessage: string) => {
    const message = rawMessage.trim();
    if (!message) return;

    const reply = getAssistantReply(message);
    setMessages((current) => [
      ...current,
      { id: nextId, role: "user", text: message },
      { id: nextId + 1, role: "assistant", ...reply }
    ]);
    setInput("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  const open = Boolean(anchorEl);
  const handleOpen = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const close = () => setAnchorEl(null);

  return (
    <>
      <IconButton
        aria-label="Open finance assistant"
        onClick={handleOpen}
        sx={{
          position: "fixed",
          right: { xs: 16, sm: 24 },
          bottom: { xs: "calc(92px + env(safe-area-inset-bottom))", md: 24 },
          zIndex: (currentTheme) => currentTheme.zIndex.speedDial,
          width: 54,
          height: 54,
          bgcolor: "primary.main",
          color: "primary.contrastText",
          boxShadow: 5,
          "&:hover": { bgcolor: "primary.dark" }
        }}
      >
        <SmartToyRoundedIcon />
      </IconButton>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: { xs: "calc(100vw - 24px)", sm: 410 },
              height: { xs: "min(620px, calc(100vh - 132px))", sm: 640 },
              maxHeight: "calc(100vh - 32px)",
              border: 1,
              borderColor: "divider",
              overflow: "hidden"
            }
          }
        }}
      >
        <Stack sx={{ height: "100%", minHeight: 0 }}>
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ px: 2.25, py: 1.75, borderBottom: 1, borderColor: "divider" }}>
            <Box sx={{ width: 40, height: 40, borderRadius: 2.5, display: "grid", placeItems: "center", bgcolor: "primary.main", color: "primary.contrastText" }}>
              <SmartToyRoundedIcon />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography fontWeight={900}>Finance Assistant</Typography>
              <Typography variant="caption" color="text.secondary">Connected to the assistant button</Typography>
            </Box>
            <IconButton onClick={close} aria-label="Close assistant">
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
            <Box sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "background.default" }}>
              <Stack spacing={1.5}>
                {messages.map((message) => (
                  <Stack key={message.id} alignItems={message.role === "user" ? "flex-end" : "flex-start"}>
                    <Paper
                      variant="outlined"
                      sx={{
                        maxWidth: "86%",
                        px: 1.75,
                        py: 1.25,
                        borderRadius: 3,
                        bgcolor: message.role === "user" ? "primary.main" : "background.paper",
                        color: message.role === "user" ? "primary.contrastText" : "text.primary"
                      }}
                    >
                      <Typography variant="body2">{message.text}</Typography>
                      {message.route && (
                        <Button
                          size="small"
                          variant={message.role === "user" ? "outlined" : "text"}
                          sx={{ mt: 0.75, px: 0 }}
                          onClick={() => {
                            navigate(message.route!);
                            close();
                          }}
                        >
                          {message.routeLabel}
                        </Button>
                      )}
                    </Paper>
                  </Stack>
                ))}
              </Stack>
            </Box>

            <Box sx={{ p: 1.75, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}>
              <Stack direction="row" spacing={0.75} sx={{ mb: 1.25, overflowX: "auto", pb: 0.5 }}>
                {quickPrompts.map((prompt) => (
                  <Chip key={prompt} label={prompt} clickable onClick={() => sendMessage(prompt)} sx={{ flexShrink: 0 }} />
                ))}
              </Stack>
              <Stack component="form" direction="row" spacing={1} onSubmit={handleSubmit}>
                <TextField
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask about the app..."
                  fullWidth
                  autoComplete="off"
                />
                <IconButton type="submit" color="primary" disabled={!input.trim()} aria-label="Send message">
                  <SendRoundedIcon />
                </IconButton>
              </Stack>
            </Box>
          </Box>
        </Stack>
      </Popover>
    </>
  );
}
