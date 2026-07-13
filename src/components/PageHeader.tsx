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
        alignItems: { xs: "stretch", sm: "center" },
        justifyContent: "space-between",
        gap: 2,
        mb: 3
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography variant="body2" color="text.secondary" fontWeight={700}>
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h4" component="h1" fontWeight={800}>
          {title}
        </Typography>
      </Box>
      {action}
    </Box>
  );
}
