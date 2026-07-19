import PersonAddIcon from "@mui/icons-material/PersonAdd";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";
import { usePreferences } from "../hooks/usePreferences";
import { getApiErrorMessage } from "../utils/formatters";

const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[0-9]/, "Password must contain a number.")
  .regex(/[^A-Za-z0-9]/, "Password must contain a symbol.");

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required."),
    email: z.string().trim().email("Enter a valid email address."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password.")
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match."
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, login } = useAuth();
  const { initializeNewUserPreferences } = usePreferences();
  const navigate = useNavigate();

  const {
    control,
    handleSubmit,
    formState: { isSubmitting }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessage(null);

    try {
      const response = await register({
        fullName: values.fullName,
        email: values.email,
        password: values.password
      });

      if (!response.success) {
        setServerMessage(response.message || "Registration failed.");
        return;
      }

      if (!response.token) {
        await login({ email: values.email, password: values.password });
      }

      initializeNewUserPreferences(values.email, values.fullName);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setServerMessage(getApiErrorMessage(error));
    }
  });

  const passwordAdornment = (visible: boolean, toggle: () => void, label: string) => (
    <InputAdornment position="end">
      <IconButton aria-label={label} edge="end" onClick={toggle}>
        {visible ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Stack component="form" spacing={2.25} onSubmit={onSubmit}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Create account
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Start managing your finances in one organized workspace.
        </Typography>
      </Stack>

      {serverMessage && <Alert severity="error">{serverMessage}</Alert>}

      <Controller
        name="fullName"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Full name"
            autoComplete="name"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            fullWidth
          />
        )}
      />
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
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            slotProps={{
              input: {
                endAdornment: passwordAdornment(
                  showPassword,
                  () => setShowPassword((current) => !current),
                  showPassword ? "Hide password" : "Show password"
                )
              }
            }}
            fullWidth
          />
        )}
      />
      <Controller
        name="confirmPassword"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Confirm password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            slotProps={{
              input: {
                endAdornment: passwordAdornment(
                  showConfirmPassword,
                  () => setShowConfirmPassword((current) => !current),
                  showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"
                )
              }
            }}
            fullWidth
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        startIcon={<PersonAddIcon />}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account" : "Create account"}
      </Button>

      <Typography variant="body2" color="text.secondary">
        Already registered?{" "}
        <Link component={RouterLink} to="/login" fontWeight={800}>
          Login
        </Link>
      </Typography>

      <Typography variant="body2" color="text.secondary">
        Prefer passwordless registration?{" "}
        <Link component={RouterLink} to="/mobile-auth" fontWeight={800}>
          Use a mobile number
        </Link>
      </Typography>
    </Stack>
  );
}
