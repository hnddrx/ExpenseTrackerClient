import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import InputAdornment from "@mui/material/InputAdornment";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { navigationItems } from "../config/navigation";

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
};

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
    }
  }, [open]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return navigationItems;
    }

    return navigationItems.filter((item) =>
      [item.label, item.group, ...(item.keywords ?? [])]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [query]);

  const goTo = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          position: "absolute",
          top: { xs: 16, sm: 72 },
          m: 0,
          overflow: "hidden"
        }
      }}
    >
      <DialogContent sx={{ p: 0 }}>
        <TextField
          autoFocus
          fullWidth
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search pages and tools..."
          variant="standard"
          slotProps={{
            input: {
              disableUnderline: true,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon color="action" />
                </InputAdornment>
              ),
              sx: { px: 2.5, py: 1.75, fontSize: "1rem" }
            }
          }}
        />

        <Box sx={{ borderTop: 1, borderColor: "divider", maxHeight: 420, overflowY: "auto" }}>
          {results.length === 0 ? (
            <Stack spacing={0.5} alignItems="center" sx={{ py: 6, px: 3 }}>
              <Typography fontWeight={800}>No matching destination</Typography>
              <Typography variant="body2" color="text.secondary">
                Try a page name such as Budgets or Reports.
              </Typography>
            </Stack>
          ) : (
            <List sx={{ p: 1.25 }}>
              {results.map((item) => (
                <ListItemButton
                  key={item.path}
                  onClick={() => goTo(item.path)}
                  sx={{ borderRadius: 2, px: 1.5, py: 1 }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 42,
                      color: "primary.main",
                      "& svg": { fontSize: 21 }
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    secondary={item.group}
                    primaryTypographyProps={{ fontWeight: 800 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Open
                  </Typography>
                </ListItemButton>
              ))}
            </List>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}
