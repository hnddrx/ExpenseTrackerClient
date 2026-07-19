import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";
import KeyboardCommandKeyRoundedIcon from "@mui/icons-material/KeyboardCommandKeyRounded";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { alpha, useTheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AppLogo } from "../components/AppLogo";
import { CommandPalette } from "../components/CommandPalette";
import { FinanceChatbot } from "../components/FinanceChatbot";
import { FloatingCalendar } from "../components/FloatingCalendar";
import { MobileBottomNavigation } from "../components/MobileBottomNavigation";
import { OnboardingWalkthrough } from "../components/OnboardingWalkthrough";
import { getNavigationItem, navigationItems } from "../config/navigation";
import { useAuth } from "../hooks/useAuth";
import { useColorMode } from "../hooks/useColorMode";
import { usePreferences } from "../hooks/usePreferences";
import { notificationService } from "../services/notificationService";
import { preloadRoute } from "../routes/routePreload";

const expandedDrawerWidth = 276;
const collapsedDrawerWidth = 92;
const groups = ["Overview", "Money", "Planning", "Insights"] as const;

function getInitials(email?: string) {
  if (!email) {
    return "U";
  }

  return email
    .split("@")[0]
    .split(/[._-]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const { profileImage, displayName, showFinanceAssistant } = usePreferences();
  const drawerWidth = isCollapsed ? collapsedDrawerWidth : expandedDrawerWidth;
  const activeNavigationItem = getNavigationItem(location.pathname);
  const notificationsQuery = useQuery({
    queryKey: ["notifications", "all"],
    queryFn: () => notificationService.getAll(false),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    retry: false
  });
  const unreadNotificationCount = (notificationsQuery.data ?? []).filter(
    (notification) => !notification.isRead
  ).length;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const groupedNavigation = useMemo(
    () =>
      groups.map((group) => ({
        group,
        items: navigationItems.filter((item) => item.group === group)
      })),
    []
  );

  const handleNavigate = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    setProfileAnchor(null);
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const openProfileMenu = (event: MouseEvent<HTMLElement>) => {
    setProfileAnchor(event.currentTarget);
  };

  const drawerContent = (mobile = false) => (
    <Stack sx={{ height: "100%", bgcolor: "background.paper" }}>
      <Toolbar
        sx={{
          minHeight: "76px !important",
          px: isCollapsed && !mobile ? 2.25 : 2.5,
          justifyContent: isCollapsed && !mobile ? "center" : "space-between"
        }}
      >
        <AppLogo compact={isCollapsed && !mobile} />
        {!mobile && !isCollapsed && (
          <Tooltip title="Collapse navigation">
            <IconButton size="small" onClick={() => setIsCollapsed(true)}>
              <ChevronLeftRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Toolbar>

      <Divider />

      <Box sx={{ flex: 1, overflowY: "auto", px: 1.25, py: 1.75 }}>
        {groupedNavigation.map(({ group, items }, groupIndex) => (
          <Box key={group} sx={{ mb: groupIndex === groupedNavigation.length - 1 ? 0 : 1.75 }}>
            {(!isCollapsed || mobile) && (
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ display: "block", px: 1.25, mb: 0.5, fontWeight: 850, letterSpacing: "0.08em" }}
              >
                {group}
              </Typography>
            )}
            <List disablePadding>
              {items.map((item) => {
                const selected =
                  location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
                const button = (
                  <ListItemButton
                    key={item.path}
                    selected={selected}
                    onClick={() => handleNavigate(item.path)}
                    onMouseEnter={() => preloadRoute(item.path)}
                    onFocus={() => preloadRoute(item.path)}
                    onTouchStart={() => preloadRoute(item.path)}
                    sx={{
                      borderRadius: 2.25,
                      mb: 0.5,
                      minHeight: 46,
                      px: isCollapsed && !mobile ? 1.25 : 1.5,
                      justifyContent: isCollapsed && !mobile ? "center" : "flex-start",
                      color: selected ? "primary.main" : "text.secondary",
                      "& .MuiListItemIcon-root": {
                        color: "inherit"
                      },
                      "&.Mui-selected": {
                        bgcolor: alpha(theme.palette.primary.main, mode === "light" ? 0.1 : 0.15),
                        color: "primary.main",
                        "&:hover": {
                          bgcolor: alpha(theme.palette.primary.main, mode === "light" ? 0.13 : 0.18)
                        }
                      },
                      "&:hover": {
                        bgcolor: "action.hover",
                        color: "text.primary"
                      }
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: isCollapsed && !mobile ? 0 : 40,
                        justifyContent: "center",
                        "& svg": { fontSize: 21 }
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {(!isCollapsed || mobile) && (
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{ fontWeight: selected ? 850 : 720, fontSize: "0.9rem" }}
                      />
                    )}
                  </ListItemButton>
                );

                if (isCollapsed && !mobile) {
                  return (
                    <Tooltip key={item.path} title={item.label} placement="right">
                      {button}
                    </Tooltip>
                  );
                }

                return button;
              })}
            </List>
          </Box>
        ))}
      </Box>

      {!mobile && isCollapsed && (
        <>
          <Divider />
          <Box sx={{ p: 1.5 }}>
            <Tooltip title="Expand navigation" placement="right">
              <IconButton
                onClick={() => setIsCollapsed(false)}
                sx={{ width: "100%", height: 44, border: 1, borderColor: "divider" }}
              >
                <MenuRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      )}
    </Stack>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        color="inherit"
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          ml: { md: `${drawerWidth}px` },
          width: { md: `calc(100% - ${drawerWidth}px)` },
          transition: theme.transitions.create(["margin", "width"], {
            duration: theme.transitions.duration.shorter
          })
        }}
      >
        <Toolbar sx={{ minHeight: "76px !important", gap: 1.5, px: { xs: 1.5, sm: 2.5, lg: 3.5 } }}>
          {!isDesktop && (
            <IconButton edge="start" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <MenuRoundedIcon />
            </IconButton>
          )}

          {!isDesktop ? (
            <AppLogo compact />
          ) : (
            <Box sx={{ minWidth: 160 }}>
              <Typography variant="body2" color="text.secondary" fontWeight={700}>
                Workspace
              </Typography>
              <Typography variant="subtitle1" fontWeight={850} lineHeight={1.15}>
                {activeNavigationItem?.label ?? "ExpenseTracker"}
              </Typography>
            </Box>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <ButtonBase
            onClick={() => setCommandOpen(true)}
            sx={{
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              minWidth: { sm: 210, lg: 270 },
              px: 1.5,
              py: 1,
              borderRadius: 2.25,
              border: 1,
              borderColor: "divider",
              bgcolor: "background.default",
              color: "text.secondary",
              "&:hover": { borderColor: "primary.main", color: "text.primary" }
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <SearchRoundedIcon fontSize="small" />
              <Typography variant="body2" fontWeight={700}>
                Search
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.25} alignItems="center">
              <KeyboardCommandKeyRoundedIcon sx={{ fontSize: 14 }} />
              <Typography variant="caption" fontWeight={800}>
                K
              </Typography>
            </Stack>
          </ButtonBase>

          <Tooltip title="Notifications">
            <IconButton
              aria-label={`${unreadNotificationCount} unread notifications`}
              onClick={() => navigate("/notifications")}
            >
              <Badge badgeContent={unreadNotificationCount} color="error" max={99}>
                <NotificationsRoundedIcon />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}>
            <IconButton aria-label="Toggle color mode" onClick={toggleMode}>
              {mode === "light" ? <DarkModeRoundedIcon /> : <LightModeRoundedIcon />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Account menu">
            <IconButton onClick={openProfileMenu} sx={{ p: 0.5 }}>
              <Avatar
                src={profileImage ?? undefined}
                sx={{ width: 36, height: 36, bgcolor: "primary.main", fontWeight: 850, fontSize: "0.78rem" }}
              >
                {getInitials(user?.email)}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 }, transition: theme.transitions.create("width") }}
        aria-label="Primary navigation"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": { width: expandedDrawerWidth }
          }}
        >
          {drawerContent(true)}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider",
              transition: theme.transitions.create("width", {
                duration: theme.transitions.duration.shorter
              }),
              overflowX: "hidden"
            }
          }}
          open
        >
          {drawerContent(false)}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          px: { xs: 1.25, sm: 2.5, lg: 3.5 },
          pt: { xs: 2, sm: 3.5 },
          pb: { xs: "calc(112px + env(safe-area-inset-bottom))", md: 4 },
          mt: "76px"
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 1540, mx: "auto" }}>
          <Outlet />
        </Box>
      </Box>

      <MobileBottomNavigation onMore={() => setMobileOpen(true)} />
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <FloatingCalendar />
      {showFinanceAssistant && <FinanceChatbot />}
      <OnboardingWalkthrough />

      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 220, p: 0.75 } } }}
      >
        <Box sx={{ px: 1.5, py: 1 }}>
          <Typography variant="body2" fontWeight={850}>
            {displayName || "My workspace"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email ?? "Signed in"}
          </Typography>
        </Box>
        <Divider sx={{ my: 0.75 }} />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate("/profile");
          }}
          sx={{ borderRadius: 1.5 }}
        >
          <PersonRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          Profile
        </MenuItem>
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate("/settings");
          }}
          sx={{ borderRadius: 1.5 }}
        >
          <SettingsRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          Settings
        </MenuItem>
        <MenuItem onClick={toggleMode} sx={{ borderRadius: 1.5 }}>
          {mode === "light" ? (
            <DarkModeRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          ) : (
            <LightModeRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          )}
          {mode === "light" ? "Dark mode" : "Light mode"}
        </MenuItem>
        <MenuItem onClick={handleLogout} sx={{ borderRadius: 1.5, color: "error.main" }}>
          <LogoutRoundedIcon fontSize="small" sx={{ mr: 1.25 }} />
          Logout
        </MenuItem>
      </Menu>
    </Box>
  );
}
