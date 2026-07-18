import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

type PageHeaderProps = {
  title: string;
  eyebrow?: string;
  action?: ReactNode;
};

export function PageHeader({ title, eyebrow, action }: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "flex-end" },
        justifyContent: "space-between",
        gap: 2,
        mb: { xs: 2.5, sm: 3.25 }
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography
            variant="body2"
            color="text.secondary"
            fontWeight={750}
            sx={{ mb: 0.5 }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography
          variant="h4"
          component="h1"
          fontWeight={850}
          sx={{ fontSize: { xs: "1.85rem", sm: "2.15rem" }, letterSpacing: "-0.035em" }}
        >
          {title}
        </Typography>
      </Box>
      {action && (
        <Box
          sx={{
            flexShrink: 0,
            width: { xs: "100%", sm: "auto" },
            "& > .MuiStack-root": {
              width: { xs: "100%", sm: "auto" },
              flexWrap: "wrap"
            },
            "& .MuiButton-root": { flex: { xs: "1 1 140px", sm: "initial" } }
          }}
        >
          {action}
        </Box>
      )}
    </Box>
  );
}
