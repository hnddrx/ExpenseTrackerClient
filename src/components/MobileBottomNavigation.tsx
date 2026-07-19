import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Paper from "@mui/material/Paper";
import { useLocation, useNavigate } from "react-router-dom";
import { mobilePrimaryItems } from "../config/navigation";
import { preloadRoute } from "../routes/routePreload";

type MobileBottomNavigationProps = {
  onMore: () => void;
};

export function MobileBottomNavigation({ onMore }: MobileBottomNavigationProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const activeItem = mobilePrimaryItems.find(
    (item) => location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
  );
  const value = activeItem?.path ?? "more";

  return (
    <Paper
      component="nav"
      elevation={0}
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        left: 10,
        right: 10,
        bottom: "max(10px, env(safe-area-inset-bottom))",
        zIndex: (theme) => theme.zIndex.appBar + 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        overflow: "hidden",
        boxShadow: "0 16px 42px rgba(20, 38, 31, 0.16)"
      }}
    >
      <BottomNavigation
        showLabels
        sx={{ height: 68, "& .MuiBottomNavigationAction-label": { fontSize: "0.68rem", fontWeight: 800 } }}
        value={value}
        onChange={(_, nextValue: string) => {
          if (nextValue === "more") {
            onMore();
            return;
          }

          navigate(nextValue);
        }}
      >
        {mobilePrimaryItems.map((item) => (
          <BottomNavigationAction
            key={item.path}
            label={item.shortLabel ?? item.label}
            value={item.path}
            icon={item.icon}
            onMouseEnter={() => preloadRoute(item.path)}
            onFocus={() => preloadRoute(item.path)}
            onTouchStart={() => preloadRoute(item.path)}
          />
        ))}
        <BottomNavigationAction label="More" value="more" icon={<AppsRoundedIcon />} />
      </BottomNavigation>
    </Paper>
  );
}
