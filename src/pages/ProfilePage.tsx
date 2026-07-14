import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LogoutIcon from "@mui/icons-material/Logout";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { useAuth } from "../hooks/useAuth";
import { usePreferences } from "../hooks/usePreferences";

const maxProfileImageSize = 2 * 1024 * 1024;

export function ProfilePage() {
  const { user, logout } = useAuth();
  const { profileImage, setProfileImage } = usePreferences();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const email = user?.email ?? "Signed in user";
  const initials = email.slice(0, 1).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose a valid image file.");
      return;
    }

    if (file.size > maxProfileImageSize) {
      setUploadError("Profile image must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
        setUploadError(null);
      }
    };
    reader.onerror = () => setUploadError("The image could not be read.");
    reader.readAsDataURL(file);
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

      <Box sx={{ maxWidth: 820 }}>
        <SectionCard
          title="User Profile"
          subtitle="Personalize your account with a profile image stored securely in this browser."
        >
          <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ xs: "flex-start", sm: "center" }}>
            <Avatar
              src={profileImage ?? undefined}
              alt={email}
              sx={{
                width: 104,
                height: 104,
                bgcolor: "primary.main",
                fontSize: 34,
                fontWeight: 900,
                border: 4,
                borderColor: "background.paper",
                boxShadow: 2
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography variant="h5" fontWeight={900} sx={{ overflowWrap: "anywhere" }}>
                {email}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap", rowGap: 1 }}>
                <Chip label="Authenticated" color="success" variant="outlined" />
                {user?.expiresAt && (
                  <Chip
                    label={`Token expires ${dayjs(user.expiresAt).format("MMM D, YYYY h:mm A")}`}
                    variant="outlined"
                  />
                )}
              </Stack>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={handleImageUpload}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ mt: 2.25 }}>
                <Button
                  variant="contained"
                  startIcon={<PhotoCameraRoundedIcon />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {profileImage ? "Change photo" : "Upload photo"}
                </Button>
                {profileImage && (
                  <Button
                    color="error"
                    variant="outlined"
                    startIcon={<DeleteOutlineRoundedIcon />}
                    onClick={() => setProfileImage(null)}
                  >
                    Remove
                  </Button>
                )}
              </Stack>
              <Typography variant="caption" color={uploadError ? "error" : "text.secondary"} display="block" sx={{ mt: 1 }}>
                {uploadError ?? "PNG, JPG, WEBP or GIF. Maximum size: 2 MB."}
              </Typography>
            </Box>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
              gap: 1.5,
              mt: 3,
              pt: 3,
              borderTop: 1,
              borderColor: "divider"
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
