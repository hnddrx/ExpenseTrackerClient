import LoginIcon from "@mui/icons-material/Login";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { getApiErrorMessage } from "../utils/formatters";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.")
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const { login, googleSignIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from
    ?.pathname;

  const {
    control,
    handleSubmit,
    formState: { isSubmitting }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessage(null);

    try {
      await login(values);
      navigate(from ?? "/dashboard", { replace: true });
    } catch (error) {
      setServerMessage(getApiErrorMessage(error));
    }
  });

  const handleGoogleCredential = useCallback(async (credential: string) => {
    setServerMessage(null);

    try {
      await googleSignIn(credential);
      navigate(from ?? "/dashboard", { replace: true });
    } catch (error) {
      setServerMessage(getApiErrorMessage(error));
      throw error;
    }
  }, [from, googleSignIn, navigate]);

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Login
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Welcome back to ExpenseTracker Pro.
        </Typography>
      </Stack>

      {serverMessage && <Alert severity="error">{serverMessage}</Alert>}

      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Email"
            type="email"
            autoComplete="email"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            fullWidth
          />
        )}
      />
      <Controller
        name="password"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Password"
            type="password"
            autoComplete="current-password"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            fullWidth
          />
        )}
      />

      <Stack direction="row" justifyContent="flex-end">
        <Link component={RouterLink} to="/forgot-password" fontWeight={750}>
          Forgot password?
        </Link>
      </Stack>

      <Button
        type="submit"
        variant="contained"
        size="large"
        startIcon={<LoginIcon />}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Signing in" : "Login"}
      </Button>

      <Divider>or</Divider>
      <GoogleSignInButton onCredential={handleGoogleCredential} />
      <Button
        component={RouterLink}
        to="/mobile-auth"
        variant="outlined"
        size="large"
        startIcon={<PhoneIphoneRoundedIcon />}
      >
        Continue with mobile
      </Button>

      <Typography variant="body2" color="text.secondary">
        Need an account?{" "}
        <Link component={RouterLink} to="/register" fontWeight={800}>
          Register
        </Link>
      </Typography>
    </Stack>
  );
}
