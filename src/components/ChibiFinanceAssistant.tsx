import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";
import { useMemo, useState } from "react";
import { formatCurrency, formatPercent } from "../utils/formatters";

type MascotMood = "happy" | "celebrate" | "thinking" | "concerned";

type ChibiFinanceAssistantProps = {
  name: string;
  balance: number;
  income: number;
  expenses: number;
  transactionCount: number;
  savingsRate: number;
  topCategory?: { category: string; amount: number };
  onAddTransaction: () => void;
  onOpenReports: () => void;
};

type Insight = {
  mood: MascotMood;
  badge: string;
  message: string;
};

export function ChibiMascot({
  mood,
  size
}: {
  mood: MascotMood;
  size?: number;
}) {
  const isConcerned = mood === "concerned";
  const isThinking = mood === "thinking";
  const isCelebrate = mood === "celebrate";

  return (
    <Box
      component="svg"
      viewBox="0 0 220 220"
      role="img"
      aria-label={`Finance mascot feeling ${mood}`}
      sx={{
        width: size ?? { xs: 142, sm: 170 },
        height: size ?? { xs: 142, sm: 170 },
        overflow: "visible",
        filter: "drop-shadow(0 16px 20px rgba(29, 59, 50, 0.16))",
        animation: "mascotFloat 3.8s ease-in-out infinite",
        "@keyframes mascotFloat": {
          "0%, 100%": { transform: "translateY(0px) rotate(-1deg)" },
          "50%": { transform: "translateY(-7px) rotate(1deg)" }
        }
      }}
    >
      <ellipse cx="110" cy="204" rx="62" ry="11" fill="rgba(25,58,49,0.12)" />
      {isCelebrate && (
        <g>
          <path d="M32 45l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#F4B85B" />
          <path d="M184 38l4 8 9 2-7 6 2 9-8-4-8 4 2-9-7-6 9-2z" fill="#F19A77" />
          <circle cx="193" cy="91" r="6" fill="#78B9A7" />
        </g>
      )}
      <path d="M68 146c5-28 21-44 42-44s38 16 43 44l8 47H60z" fill="#2F6B5F" />
      <path d="M83 154c11 11 43 11 55 0l5 39H77z" fill="#F3C58D" opacity="0.9" />
      <path d="M70 89c0-43 23-66 51-66 31 0 51 24 48 67-1 15-7 31-15 41-9 12-21 20-37 20-17 0-31-8-39-21-6-10-8-25-8-41z" fill="#FFD8C5" />
      <path
        d="M68 91c-8-50 18-78 50-78 28 0 53 18 55 57-12-10-22-23-29-36-14 20-37 35-70 42l-6 15z"
        fill="#3B2A27"
      />
      <path d="M72 88c-7 3-11 10-10 18 1 10 8 17 17 17l-7-35zM164 88c8 3 12 10 11 18-1 10-8 17-17 17z" fill="#FFD8C5" />
      <path d="M91 91c5-5 14-5 19 0" stroke="#593D37" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M128 91c5-5 14-5 19 0" stroke="#593D37" strokeWidth="4" strokeLinecap="round" fill="none" />
      {isConcerned ? (
        <g>
          <ellipse cx="101" cy="101" rx="5" ry="7" fill="#49312D" />
          <ellipse cx="138" cy="101" rx="5" ry="7" fill="#49312D" />
          <path d="M111 126c5-4 13-4 18 0" stroke="#A85E59" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      ) : isThinking ? (
        <g>
          <ellipse cx="101" cy="101" rx="5" ry="7" fill="#49312D" />
          <path d="M132 101c4-3 10-3 14 0" stroke="#49312D" strokeWidth="4" strokeLinecap="round" />
          <path d="M112 123c6 2 13 2 19-1" stroke="#A85E59" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="172" cy="65" r="7" fill="#FFFFFF" opacity="0.88" />
          <circle cx="185" cy="50" r="11" fill="#FFFFFF" opacity="0.88" />
        </g>
      ) : (
        <g>
          <path d="M94 102c4 4 10 4 14 0" stroke="#49312D" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M131 102c4 4 10 4 14 0" stroke="#49312D" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M108 121c7 8 18 8 25 0" stroke="#A85E59" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      )}
      <ellipse cx="91" cy="114" rx="10" ry="5" fill="#F3A1A0" opacity="0.52" />
      <ellipse cx="148" cy="114" rx="10" ry="5" fill="#F3A1A0" opacity="0.52" />
      <path d="M87 166c-10-2-21 2-27 12" stroke="#FFD8C5" strokeWidth="14" strokeLinecap="round" />
      <path d="M145 166c10-2 21 2 27 12" stroke="#FFD8C5" strokeWidth="14" strokeLinecap="round" />
      <circle cx="55" cy="181" r="10" fill="#FFD8C5" />
      <circle cx="177" cy="181" r="10" fill="#FFD8C5" />
      <circle cx="177" cy="181" r="7" fill="#F4B85B" />
      <path d="M174 181h6M177 178v6" stroke="#8B6330" strokeWidth="2" strokeLinecap="round" />
    </Box>
  );
}

export function ChibiFinanceAssistant({
  name,
  balance,
  income,
  expenses,
  transactionCount,
  savingsRate,
  topCategory,
  onAddTransaction,
  onOpenReports
}: ChibiFinanceAssistantProps) {
  const theme = useTheme();
  const [insightIndex, setInsightIndex] = useState(0);

  const insights = useMemo<Insight[]>(() => {
    const values: Insight[] = [];

    if (transactionCount === 0) {
      values.push({
        mood: "happy",
        badge: "Let’s begin",
        message: `Hi ${name}! I’m Momo, your finance buddy. Add your first transaction and I’ll start giving you personal money insights.`
      });
      return values;
    }

    if (expenses > income) {
      values.push({
        mood: "concerned",
        badge: "Spending alert",
        message:
          income > 0
            ? `Your expenses are ${formatCurrency(expenses - income)} above your recorded income. Let’s review flexible spending before the gap grows.`
            : `You have ${formatCurrency(expenses)} in expenses but no income recorded yet. Add income activity so I can give you a more accurate view.`
      });
    } else if (savingsRate >= 20) {
      values.push({
        mood: "celebrate",
        badge: "Great progress",
        message: `Nice work, ${name}! You’re retaining about ${formatPercent(savingsRate)} of your recorded income. That’s a healthy savings rhythm.`
      });
    } else {
      values.push({
        mood: "happy",
        badge: "Today’s snapshot",
        message: `You currently have ${formatCurrency(balance)} available. I’ll keep an eye on the trend as you record more activity.`
      });
    }

    if (topCategory) {
      values.push({
        mood: "thinking",
        badge: "Category insight",
        message: `${topCategory.category} is your top spending category at ${formatCurrency(topCategory.amount)}. Check whether it still matches your priorities.`
      });
    }

    values.push({
      mood: transactionCount >= 10 ? "celebrate" : "happy",
      badge: "Tracking streak",
      message: `You’ve recorded ${transactionCount} transaction${transactionCount === 1 ? "" : "s"}. Consistent tracking makes your reports and budget decisions much more useful.`
    });

    return values;
  }, [balance, expenses, income, name, savingsRate, topCategory, transactionCount]);

  const currentInsight = insights[insightIndex % insights.length];

  return (
    <Card
      elevation={0}
      sx={{
        mb: 2,
        overflow: "hidden",
        position: "relative",
        borderColor: alpha(theme.palette.primary.main, 0.16),
        background:
          theme.palette.mode === "light"
            ? "linear-gradient(135deg, #FFF9F0 0%, #F1F8F5 48%, #E7F3EF 100%)"
            : "linear-gradient(135deg, #241E18 0%, #17231F 48%, #152A24 100%)"
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 220,
          height: 220,
          borderRadius: "50%",
          bgcolor: alpha(theme.palette.secondary.main, 0.08),
          right: -80,
          top: -110
        }}
      />
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems="center"
        spacing={{ xs: 0.5, md: 2.5 }}
        sx={{ position: "relative", px: { xs: 2, sm: 2.75 }, py: { xs: 1.25, sm: 2 } }}
      >
        <Box sx={{ flexShrink: 0, mt: { xs: -0.5, md: 0 } }}>
          <ChibiMascot mood={currentInsight.mood} />
        </Box>

        <Stack spacing={1.5} sx={{ flex: 1, minWidth: 0, width: "100%", pb: { xs: 1, md: 0 } }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Chip
              size="small"
              icon={<AutoAwesomeRoundedIcon />}
              label={currentInsight.badge}
              sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: "primary.main", fontWeight: 850 }}
            />
            <Typography variant="caption" color="text.secondary" fontWeight={800}>
              Momo · Your finance buddy
            </Typography>
          </Stack>

          <Box
            sx={{
              position: "relative",
              p: { xs: 1.75, sm: 2.25 },
              borderRadius: 3,
              bgcolor: alpha(theme.palette.background.paper, 0.9),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
              boxShadow: "0 12px 30px rgba(27, 64, 54, 0.07)",
              "&::before": {
                content: '""',
                display: { xs: "none", md: "block" },
                position: "absolute",
                left: -9,
                top: 26,
                width: 16,
                height: 16,
                bgcolor: "background.paper",
                borderLeft: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                transform: "rotate(45deg)"
              }
            }}
          >
            <Typography sx={{ fontSize: { xs: "0.94rem", sm: "1.02rem" }, lineHeight: 1.65, fontWeight: 720 }}>
              {currentInsight.message}
            </Typography>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
            <Button variant="contained" startIcon={<ArrowForwardRoundedIcon />} onClick={onAddTransaction}>
              Add transaction
            </Button>
            <Button variant="outlined" onClick={onOpenReports}>
              View reports
            </Button>
            {insights.length > 1 && (
              <Button
                variant="text"
                startIcon={<RefreshRoundedIcon />}
                onClick={() => setInsightIndex((current) => (current + 1) % insights.length)}
                sx={{ ml: { sm: "auto !important" } }}
              >
                Another insight
              </Button>
            )}
          </Stack>
        </Stack>
      </Stack>
    </Card>
  );
}
