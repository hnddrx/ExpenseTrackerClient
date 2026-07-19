import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import LogoutIcon from "@mui/icons-material/Logout";
import PhotoCameraRoundedIcon from "@mui/icons-material/PhotoCameraRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { SectionCard } from "../components/SectionCard";
import { useAuth } from "../hooks/useAuth";
import { usePreferences } from "../hooks/usePreferences";

const maxProfileImageSize = 2 * 1024 * 1024;

export function ProfilePage() {
  const { user, logout } = useAuth();
  const { profileImage, setProfileImage, displayName, setDisplayName } = usePreferences();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState(displayName ?? "");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const email = user?.email ?? "Signed in user";
  const initials = (displayName || email)
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

  useEffect(() => setNameDraft(displayName ?? ""), [displayName]);

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const handleSaveName = () => {
    setDisplayName(nameDraft);
    setSavedMessage("Your profile name was saved for this account.");
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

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
        setSavedMessage("Your profile photo was saved for this account.");
      }
    };
    reader.onerror = () => setUploadError("The image could not be read.");
    reader.readAsDataURL(file);
  };

  return (
    <>
      <PageHeader
        title="Profile"
        eyebrow="Your identity and account"
        action={
          <Button variant="outlined" startIcon={<LogoutIcon />} onClick={handleLogout}>
            Logout
          </Button>
        }
      />

      <Box sx={{ maxWidth: 900 }}>
        <Stack spacing={2}>
          {savedMessage && (
            <Alert severity="success" onClose={() => setSavedMessage(null)}>
              {savedMessage}
            </Alert>
          )}

          <SectionCard
            title="Profile photo"
            subtitle="This image is saved separately for your signed-in account on this browser."
          >
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} alignItems={{ xs: "flex-start", sm: "center" }}>
              <Avatar
                src={profileImage ?? undefined}
                alt={displayName || email}
                sx={{
                  width: 112,
                  height: 112,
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
                  {displayName || email}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                  {email}
                </Typography>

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
                      onClick={() => {
                        setProfileImage(null);
                        setSavedMessage("Profile photo removed.");
                      }}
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
          </SectionCard>

          <SectionCard
            title="Personal information"
            subtitle="Use a friendly display name for dashboard greetings and navigation."
          >
            <Stack spacing={2.5}>
              <TextField
                label="Display name"
                value={nameDraft}
                onChange={(event) => setNameDraft(event.target.value)}
                placeholder="Your name"
                helperText="This does not change the email used to sign in."
                fullWidth
              />
              <Stack direction="row" justifyContent="flex-end">
                <Button
                  variant="contained"
                  startIcon={<SaveRoundedIcon />}
                  disabled={(nameDraft.trim() || "") === (displayName || "")}
                  onClick={handleSaveName}
                  sx={{ width: { xs: "100%", sm: "auto" } }}
                >
                  Save profile
                </Button>
              </Stack>
            </Stack>
          </SectionCard>

          <SectionCard title="Account details" subtitle="Read-only information from your authenticated session.">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "180px 1fr" },
                gap: 1.5
              }}
            >
              <Typography color="text.secondary" fontWeight={700}>Email</Typography>
              <Typography sx={{ overflowWrap: "anywhere" }}>{user?.email ?? "-"}</Typography>
              <Typography color="text.secondary" fontWeight={700}>User ID</Typography>
              <Typography sx={{ overflowWrap: "anywhere" }}>{user?.userId ?? "-"}</Typography>
              <Typography color="text.secondary" fontWeight={700}>Session</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip label="Authenticated" color="success" variant="outlined" />
                {user?.expiresAt && (
                  <Chip
                    label={`Expires ${dayjs(user.expiresAt).format("MMM D, YYYY h:mm A")}`}
                    variant="outlined"
                  />
                )}
              </Stack>
            </Box>
          </SectionCard>
        </Stack>
      </Box>
    </>
  );
}
