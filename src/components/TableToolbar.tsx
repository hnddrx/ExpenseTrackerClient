import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useState, type MouseEvent, type ReactNode } from "react";

export type TableFilterOption = {
  value: string;
  label: string;
  active: boolean;
};

export type TableGroupOption = {
  value: string;
  label: string;
};

type TableToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  children?: ReactNode;
  filterOptions?: TableFilterOption[];
  onFilterToggle?: (value: string) => void;
  groupByOptions?: TableGroupOption[];
  groupBy?: string;
  onGroupByChange?: (value: string) => void;
};

export function TableToolbar({
  search,
  onSearchChange,
  onRefresh,
  isRefreshing = false,
  children,
  filterOptions = [],
  onFilterToggle,
  groupByOptions = [],
  groupBy = "none",
  onGroupByChange
}: TableToolbarProps) {
  const [searchMenuAnchor, setSearchMenuAnchor] = useState<HTMLElement | null>(null);
  const refreshLabel = isRefreshing ? "Refreshing data" : "Refresh data";
  const activeFilters = filterOptions.filter((option) => option.active);
  const activeGroup = groupByOptions.find((option) => option.value === groupBy);
  const hasSearchOptions = filterOptions.length > 0 || groupByOptions.length > 0;

  const openSearchMenu = (event: MouseEvent<HTMLElement>) => {
    setSearchMenuAnchor(event.currentTarget);
  };

  return (
    <Stack spacing={1} sx={{ width: "100%" }}>
      <Stack
        direction={{ xs: "column", lg: "row" }}
        spacing={1.25}
        alignItems={{ xs: "stretch", lg: "center" }}
        sx={{ width: "100%" }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "stretch",
            flex: { xs: "1 1 auto", lg: "0 1 430px" },
            minWidth: { lg: 320 }
          }}
        >
          <TextField
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search records"
            inputProps={{ "aria-label": "Search records" }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <Tooltip title="Clear search">
                      <IconButton
                        aria-label="Clear search"
                        edge="end"
                        size="small"
                        onClick={() => onSearchChange("")}
                      >
                        <CloseRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ) : undefined
              }
            }}
            sx={{
              flex: 1,
              "& .MuiOutlinedInput-root": hasSearchOptions
                ? {
                    borderTopRightRadius: 0,
                    borderBottomRightRadius: 0
                  }
                : undefined
            }}
          />

          {hasSearchOptions && (
            <Tooltip title="Filters and group by">
              <IconButton
                aria-label="Open search options"
                aria-haspopup="menu"
                aria-expanded={Boolean(searchMenuAnchor)}
                onClick={openSearchMenu}
                sx={{
                  width: 46,
                  border: 1,
                  borderLeft: 0,
                  borderColor: "divider",
                  borderTopLeftRadius: 0,
                  borderBottomLeftRadius: 0,
                  bgcolor: "background.paper"
                }}
              >
                <FilterListRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "stretch",
            gap: 1,
            flex: { xs: "1 1 auto", lg: "0 1 auto" },
            width: { xs: "100%", lg: "auto" },
            ml: { lg: "auto" }
          }}
        >
          {children && (
            <Box
              sx={{
                display: "flex",
                flex: "1 1 auto",
                flexWrap: "wrap",
                gap: 1,
                minWidth: 0,
                "& > *": {
                  flex: { xs: "1 1 150px", sm: "0 1 auto" },
                  minWidth: { xs: 0, sm: 150 }
                },
                "& .MuiFormControl-root, & .MuiTextField-root": {
                  width: { xs: "100%", sm: "auto" }
                },
                "& > .MuiChip-root": {
                  flex: "0 0 auto",
                  minWidth: 0,
                  alignSelf: "center"
                }
              }}
            >
              {children}
            </Box>
          )}

          <Tooltip title={isRefreshing ? "Refreshing" : "Refresh"}>
            <span>
              <IconButton
                aria-label={refreshLabel}
                onClick={onRefresh}
                disabled={isRefreshing}
                sx={{
                  display: { xs: "inline-flex", sm: "none" },
                  width: 42,
                  height: 42,
                  border: 1,
                  borderColor: "divider",
                  flexShrink: 0
                }}
              >
                {isRefreshing ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <RefreshRoundedIcon fontSize="small" />
                )}
              </IconButton>
            </span>
          </Tooltip>

          <Button
            variant="outlined"
            aria-label={refreshLabel}
            onClick={onRefresh}
            disabled={isRefreshing}
            startIcon={
              isRefreshing ? (
                <CircularProgress size={17} color="inherit" />
              ) : (
                <RefreshRoundedIcon fontSize="small" />
              )
            }
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              flexShrink: 0,
              alignSelf: "stretch"
            }}
          >
            {isRefreshing ? "Refreshing" : "Refresh"}
          </Button>
        </Box>
      </Stack>

      {(activeFilters.length > 0 || activeGroup) && (
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {activeFilters.map((option) => (
            <Chip
              key={option.value}
              size="small"
              label={option.label}
              onDelete={onFilterToggle ? () => onFilterToggle(option.value) : undefined}
            />
          ))}
          {activeGroup && (
            <Chip
              size="small"
              icon={<ViewListRoundedIcon />}
              label={`Group by: ${activeGroup.label}`}
              onDelete={onGroupByChange ? () => onGroupByChange("none") : undefined}
              variant="outlined"
            />
          )}
        </Stack>
      )}

      <Menu
        anchorEl={searchMenuAnchor}
        open={Boolean(searchMenuAnchor)}
        onClose={() => setSearchMenuAnchor(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { mt: 0.75, minWidth: 260, p: 0.75 } } }}
      >
        {filterOptions.length > 0 && (
          <Box>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ display: "block", px: 1.25, py: 0.5, fontWeight: 900 }}
            >
              Filters
            </Typography>
            {filterOptions.map((option) => (
              <MenuItem
                key={option.value}
                onClick={() => onFilterToggle?.(option.value)}
                sx={{ borderRadius: 1.5 }}
              >
                <ListItemIcon>
                  {option.active ? <CheckRoundedIcon fontSize="small" /> : null}
                </ListItemIcon>
                <ListItemText>{option.label}</ListItemText>
              </MenuItem>
            ))}
          </Box>
        )}

        {filterOptions.length > 0 && groupByOptions.length > 0 && <Divider sx={{ my: 0.75 }} />}

        {groupByOptions.length > 0 && (
          <Box>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ display: "block", px: 1.25, py: 0.5, fontWeight: 900 }}
            >
              Group By
            </Typography>
            <MenuItem
              onClick={() => onGroupByChange?.("none")}
              sx={{ borderRadius: 1.5 }}
            >
              <ListItemIcon>
                {groupBy === "none" ? <CheckRoundedIcon fontSize="small" /> : null}
              </ListItemIcon>
              <ListItemText>No grouping</ListItemText>
            </MenuItem>
            {groupByOptions.map((option) => (
              <MenuItem
                key={option.value}
                onClick={() => onGroupByChange?.(option.value)}
                sx={{ borderRadius: 1.5 }}
              >
                <ListItemIcon>
                  {groupBy === option.value ? <CheckRoundedIcon fontSize="small" /> : null}
                </ListItemIcon>
                <ListItemText>{option.label}</ListItemText>
              </MenuItem>
            ))}
          </Box>
        )}
      </Menu>
    </Stack>
  );
}
