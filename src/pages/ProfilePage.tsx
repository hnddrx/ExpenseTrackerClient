import LogoutIcon from "@mui/icons-material/Logout";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { useAuth } from "../hooks/useAuth";

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const email = user?.email ?? "Signed in user";
  const initials = email.slice(0, 1).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Profile"
        eyebrow="Account"
        action={
          <Button variant="outlined" startIcon={<LogoutIcon />} onClick={handleLogout}>
            Logout
          </Button>
        }
      />

      <Box sx={{ maxWidth: 760 }}>
        <SectionCard title="User Profile">
          <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ xs: "flex-start", sm: "center" }}>
            <Avatar
              sx={{
                width: 88,
                height: 88,
                bgcolor: "primary.main",
                fontSize: 32,
                fontWeight: 900
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h5" fontWeight={900} noWrap>
                {email}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                <Chip label="Authenticated" color="success" variant="outlined" />
                {user?.expiresAt && (
                  <Chip
                    label={`Token expires ${dayjs(user.expiresAt).format("MMM D, YYYY h:mm A")}`}
                    variant="outlined"
                  />
                )}
              </Stack>
            </Box>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
              gap: 1.5,
              mt: 3
            }}
          >
            <Typography color="text.secondary" fontWeight={700}>
              Email
            </Typography>
            <Typography sx={{ overflowWrap: "anywhere" }}>{user?.email ?? "-"}</Typography>
            <Typography color="text.secondary" fontWeight={700}>
              User ID
            </Typography>
            <Typography sx={{ overflowWrap: "anywhere" }}>{user?.userId ?? "-"}</Typography>
          </Box>
        </SectionCard>
      </Box>
    </>
  );
}
