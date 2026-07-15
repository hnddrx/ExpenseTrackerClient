import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

type AppLogoProps = {
  compact?: boolean;
  inverse?: boolean;
};

export function AppLogo({
  compact = false,
  inverse = false,
}: AppLogoProps) {
  const mascotSize = compact ? 34 : 42;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: compact ? 0 : 1.25,
        minWidth: 0,
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 220 220"
        role="img"
        aria-label="MoMo mascot"
        sx={{
          width: mascotSize,
          height: mascotSize,
          flexShrink: 0,
          overflow: "visible",
          filter: "drop-shadow(0 4px 6px rgba(29, 59, 50, 0.16))",
        }}
      >
        <ellipse
          cx="110"
          cy="204"
          rx="62"
          ry="11"
          fill="rgba(25,58,49,0.12)"
        />

        <path
          d="M68 146c5-28 21-44 42-44s38 16 43 44l8 47H60z"
          fill="#2F6B5F"
        />

        <path
          d="M83 154c11 11 43 11 55 0l5 39H77z"
          fill="#F3C58D"
          opacity="0.9"
        />

        <path
          d="M70 89c0-43 23-66 51-66 31 0 51 24 48 67-1 15-7 31-15 41-9 12-21 20-37 20-17 0-31-8-39-21-6-10-8-25-8-41z"
          fill="#FFD8C5"
        />

        <path
          d="M68 91c-8-50 18-78 50-78 28 0 53 18 55 57-12-10-22-23-29-36-14 20-37 35-70 42l-6 15z"
          fill="#3B2A27"
        />

        <path
          d="M72 88c-7 3-11 10-10 18 1 10 8 17 17 17l-7-35zM164 88c8 3 12 10 11 18-1 10-8 17-17 17z"
          fill="#FFD8C5"
        />

        <path
          d="M94 102c4 4 10 4 14 0"
          stroke="#49312D"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        <path
          d="M131 102c4 4 10 4 14 0"
          stroke="#49312D"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        <path
          d="M108 121c7 8 18 8 25 0"
          stroke="#A85E59"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        <ellipse
          cx="91"
          cy="114"
          rx="10"
          ry="5"
          fill="#F3A1A0"
          opacity="0.52"
        />

        <ellipse
          cx="148"
          cy="114"
          rx="10"
          ry="5"
          fill="#F3A1A0"
          opacity="0.52"
        />

        <path
          d="M87 166c-10-2-21 2-27 12"
          stroke="#FFD8C5"
          strokeWidth="14"
          strokeLinecap="round"
        />

        <path
          d="M145 166c10-2 21 2 27 12"
          stroke="#FFD8C5"
          strokeWidth="14"
          strokeLinecap="round"
        />

        <circle cx="55" cy="181" r="10" fill="#FFD8C5" />
        <circle cx="177" cy="181" r="10" fill="#FFD8C5" />
        <circle cx="177" cy="181" r="7" fill="#F4B85B" />

        <path
          d="M174 181h6M177 178v6"
          stroke="#8B6330"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </Box>

      {!compact && (
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            fontWeight={850}
            noWrap
            sx={{
              color: inverse ? "common.white" : "text.primary",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            MoMo Expense Tracker
          </Typography>

          <Typography
            variant="caption"
            noWrap
            sx={{
              display: "block",
              color: inverse
                ? "rgba(255,255,255,0.66)"
                : "text.secondary",
              lineHeight: 1.2,
            }}
          >
            Personal finance, simplified
          </Typography>
        </Box>
      )}
    </Box>
  );
}