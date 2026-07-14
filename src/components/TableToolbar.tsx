import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import type { ReactNode } from "react";

type TableToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  children?: ReactNode;
};

export function TableToolbar({
  search,
  onSearchChange,
  onRefresh,
  isRefreshing = false,
  children
}: TableToolbarProps) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.25}
      alignItems={{ xs: "stretch", md: "center" }}
      sx={{ width: "100%" }}
    >
      <TextField
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search records..."
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            )
          }
        }}
        sx={{ minWidth: { md: 250 }, flex: { xs: 1, md: "0 1 320px" } }}
      />
      {children}
      <Box sx={{ flexGrow: 1 }} />
      <Tooltip title={isRefreshing ? "Refreshing" : "Refresh data"}>
        <span>
          <IconButton
            aria-label="Refresh data"
            onClick={onRefresh}
            disabled={isRefreshing}
            sx={{
              border: 1,
              borderColor: "divider",
              alignSelf: { xs: "flex-end", md: "center" }
            }}
          >
            <RefreshRoundedIcon
              fontSize="small"
              sx={isRefreshing ? { animation: "spin 0.9s linear infinite", "@keyframes spin": { to: { transform: "rotate(360deg)" } } } : undefined}
            />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}
