import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Popover from "@mui/material/Popover";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getNavigationItem } from "../config/navigation";
import { momoService } from "../services/momoService";
import { ChibiMascot } from "./ChibiFinanceAssistant";

type ChatMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
  route?: string;
  routeLabel?: string;
};

type AssistantMode = "ready" | "smart" | "offline";

const initialPrompts = [
  "How am I doing financially?",
  "Where am I overspending?",
  "Can I cover my upcoming bills?",
  "What can I do here?"
];

function getPageGuidance(pathname: string): Omit<ChatMessage, "id" | "role"> {
  const page = getNavigationItem(pathname)?.label;

  const guidance: Record<string, Omit<ChatMessage, "id" | "role">> = {
    Dashboard: {
      text: "This is your money overview. Start with your balance, budget pulse, and upcoming payments, then customize the dashboard around the insights you use most."
    },
    Transactions: {
      text: "Use filters or Group By to find activity quickly. Add income and expenses here so your balances, budgets, reports, and MoMo insights stay accurate."
    },
    Budgets: {
      text: "Choose a month, compare planned versus actual spending, and review recurring commitments before adjusting a category budget."
    },
    Reports: {
      text: "Pick a period and the charts that answer your question. You can export the current view when you need a copy outside ExpenseTracker."
    },
    Accounts: {
      text: "Accounts are the source of your available balance. Keep transfers separate from income and expenses so your reports remain accurate."
    },
    "Financial Goals": {
      text: "Open a goal to add contributions and review how much remains. Smaller, regular contributions are often easier to sustain."
    }
  };

  return guidance[page ?? ""] ?? {
    text: `You're on ${page ?? "this page"}. I can help you understand your money or find the right feature.`
  };
}

function getLocalReply(
  message: string,
  pathname: string
): Omit<ChatMessage, "id" | "role"> {
  const value = message.toLowerCase();

  if (value.includes("what can") || value.includes("this page") || value.includes("here")) {
    return getPageGuidance(pathname);
  }

  if (value.includes("expense") || value.includes("transaction")) {
    return {
      text: "You can record income or expenses from Transactions. Use New transaction and choose the correct account and category.",
      route: "/expenses?new=1",
      routeLabel: "Add transaction"
    };
  }

  if (value.includes("report") || value.includes("chart") || value.includes("export")) {
    return {
      text: "Reports lets you customize charts, change the period, and export the current report.",
      route: "/reports",
      routeLabel: "Open reports"
    };
  }

  if (value.includes("budget")) {
    return {
      text: "Budgets compares planned spending with actual spending by category and month.",
      route: "/budgets",
      routeLabel: "Open budgets"
    };
  }

  if (value.includes("goal") || value.includes("save")) {
    return {
      text: "Financial Goals tracks targets and contributions so you can monitor what remains.",
      route: "/financial-goals",
      routeLabel: "Open goals"
    };
  }

  if (value.includes("transfer")) {
    return {
      text: "Use Transfers to move money between accounts without counting the movement as income or spending.",
      route: "/transfers",
      routeLabel: "Open transfers"
    };
  }

  return {
    text: "I couldn't load your finance insights just now, but I can still help you navigate transactions, reports, budgets, goals, transfers, and settings. Please try your question again in a moment."
  };
}

export function FinanceChatbot() {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [mode, setMode] = useState<AssistantMode>("ready");
  const [suggestedPrompts, setSuggestedPrompts] = useState(initialPrompts);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hi! I'm MoMo, your smart finance buddy. Ask naturally about balances, spending, budgets, goals, or upcoming bills. I understand short follow-up questions too."
    }
  ]);
  const navigate = useNavigate();
  const location = useLocation();
  const activePage = getNavigationItem(location.pathname)?.label ?? "your workspace";
  const nextMessageId = useRef(2);
  const isSendingRef = useRef(false);
  const activeRequestRef = useRef<AbortController | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const open = Boolean(anchorEl);

  useEffect(() => {
    if (!open) return;

    messageEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [isThinking, messages, open]);

  useEffect(
    () => () => {
      activeRequestRef.current?.abort();
    },
    []
  );

  const sendMessage = async (rawMessage: string) => {
    const message = rawMessage.trim();

    if (!message || isSendingRef.current) return;

    isSendingRef.current = true;
    setIsThinking(true);
    setInput("");

    const userMessageId = nextMessageId.current++;
    const history = messages
      .slice(-12)
      .map(({ role, text }) => ({ role, text }));

    setMessages((current) => [
      ...current,
      { id: userMessageId, role: "user", text: message }
    ]);

    const controller = new AbortController();
    activeRequestRef.current = controller;

    try {
      const response = await momoService.chat(
        {
          message,
          history,
          currentPath: location.pathname
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      const isSafeRoute = response.suggestedRoute?.startsWith("/") ?? false;
      const assistantMessageId = nextMessageId.current++;

      setMessages((current) => [
        ...current,
        {
          id: assistantMessageId,
          role: "assistant",
          text: response.message,
          route: isSafeRoute ? response.suggestedRoute! : undefined,
          routeLabel: isSafeRoute
            ? response.suggestedRouteLabel ?? "Open page"
            : undefined
        }
      ]);
      setMode(response.isSmartResponse ? "smart" : "offline");

      if (response.suggestedPrompts.length > 0) {
        setSuggestedPrompts(response.suggestedPrompts);
      }
    } catch {
      if (controller.signal.aborted) return;

      const reply = getLocalReply(message, location.pathname);

      setMessages((current) => [
        ...current,
        {
          id: nextMessageId.current++,
          role: "assistant",
          ...reply
        }
      ]);
      setMode("offline");
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
      }

      isSendingRef.current = false;
      setIsThinking(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleOpen = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const close = () => setAnchorEl(null);

  const statusText =
    mode === "smart"
      ? `Personalized insights on ${activePage}`
      : mode === "offline"
        ? `Basic help on ${activePage}`
        : `Ready on ${activePage}`;

  return (
    <>
      <IconButton
        aria-label="Open MoMo smart finance assistant"
        onClick={handleOpen}
        sx={{
          position: "fixed",
          right: { xs: 16, sm: 24 },
          bottom: { xs: "calc(92px + env(safe-area-inset-bottom))", md: 24 },
          zIndex: (currentTheme) => currentTheme.zIndex.speedDial,
          width: 56,
          height: 56,
          bgcolor: "#FFF9F0",
          color: "primary.main",
          border: 1,
          borderColor: "primary.main",
          boxShadow: 5,
          "&:hover": { bgcolor: "#F3FBF7", transform: "translateY(-2px)" },
          transition: "transform 160ms ease, background-color 160ms ease"
        }}
      >
        <ChibiMascot mood={isThinking ? "thinking" : "happy"} size={52} />
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            right: 1,
            bottom: 2,
            width: 12,
            height: 12,
            borderRadius: "50%",
            bgcolor: isThinking ? "warning.main" : "success.main",
            border: "2px solid white"
          }}
        />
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
              width: { xs: "calc(100vw - 24px)", sm: 420 },
              height: { xs: "min(650px, calc(100vh - 132px))", sm: 660 },
              maxHeight: "calc(100vh - 32px)",
              border: 1,
              borderColor: "divider",
              overflow: "hidden"
            }
          }
        }}
      >
        <Stack sx={{ height: "100%", minHeight: 0 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.25}
            sx={{ px: 2.25, py: 1.75, borderBottom: 1, borderColor: "divider" }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                display: "grid",
                placeItems: "center",
                bgcolor: "#FFF9F0",
                overflow: "hidden"
              }}
            >
              <ChibiMascot mood={isThinking ? "thinking" : "happy"} size={48} />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" spacing={0.65} alignItems="center">
                <Typography fontWeight={900}>MoMo Finance Buddy</Typography>
                <AutoAwesomeRoundedIcon color="primary" sx={{ fontSize: 16 }} />
              </Stack>
              <Typography variant="caption" color="text.secondary" noWrap>
                {statusText}
              </Typography>
            </Box>
            <IconButton onClick={close} aria-label="Close assistant">
              <CloseRoundedIcon />
            </IconButton>
          </Stack>

          <Box sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
            <Box
              aria-live="polite"
              sx={{ flex: 1, overflowY: "auto", p: 2, bgcolor: "background.default" }}
            >
              <Stack spacing={1.5}>
                {messages.map((message) => (
                  <Stack
                    key={message.id}
                    alignItems={message.role === "user" ? "flex-end" : "flex-start"}
                  >
                    <Paper
                      variant="outlined"
                      sx={{
                        maxWidth: "88%",
                        px: 1.75,
                        py: 1.25,
                        borderRadius: 3,
                        bgcolor: message.role === "user" ? "primary.main" : "background.paper",
                        color: message.role === "user" ? "primary.contrastText" : "text.primary"
                      }}
                    >
                      <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
                        {message.text}
                      </Typography>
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

                {isThinking && (
                  <Stack alignItems="flex-start">
                    <Paper
                      variant="outlined"
                      sx={{ px: 1.75, py: 1.25, borderRadius: 3, bgcolor: "background.paper" }}
                    >
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <CircularProgress size={16} thickness={5} />
                        <Typography variant="body2" color="text.secondary">
                          Checking your finance data...
                        </Typography>
                      </Stack>
                    </Paper>
                  </Stack>
                )}
                <Box ref={messageEndRef} />
              </Stack>
            </Box>

            <Box
              sx={{ p: 1.75, borderTop: 1, borderColor: "divider", bgcolor: "background.paper" }}
            >
              <Stack
                direction="row"
                spacing={0.75}
                sx={{ mb: 1.25, overflowX: "auto", pb: 0.5 }}
              >
                {suggestedPrompts.map((prompt) => (
                  <Chip
                    key={prompt}
                    label={prompt}
                    clickable
                    disabled={isThinking}
                    onClick={() => void sendMessage(prompt)}
                    sx={{ flexShrink: 0 }}
                  />
                ))}
              </Stack>
              <Stack component="form" direction="row" spacing={1} onSubmit={handleSubmit}>
                <TextField
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask MoMo about your money..."
                  fullWidth
                  autoComplete="off"
                  disabled={isThinking}
                  slotProps={{ htmlInput: { maxLength: 1200 } }}
                />
                <IconButton
                  type="submit"
                  color="primary"
                  disabled={!input.trim() || isThinking}
                  aria-label="Send message"
                >
                  {isThinking ? <CircularProgress size={22} /> : <SendRoundedIcon />}
                </IconButton>
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 0.85, lineHeight: 1.35 }}
              >
                Built-in smart guidance from your saved data. No external AI model is used.
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Popover>
    </>
  );
}
