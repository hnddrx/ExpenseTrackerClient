import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function PublicRoute() {
  const { isAuthenticated, isAuthReady, isSessionRefreshing } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <>
      {!isAuthReady && isSessionRefreshing && (
        <Box
          aria-label="Checking your session"
          sx={{ position: "fixed", inset: "0 0 auto", zIndex: (theme) => theme.zIndex.tooltip }}
        >
          <LinearProgress />
        </Box>
      )}
      <Outlet />
    </>
  );
}
