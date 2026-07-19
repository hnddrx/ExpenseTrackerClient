import LockResetRoundedIcon from "@mui/icons-material/LockResetRounded";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[0-9]/, "Include a number.")
  .regex(/[^A-Za-z0-9]/, "Include a symbol.");

const schema = z
  .object({
    email: z.string().trim().email("Enter a valid email address."),
    token: z.string().min(1, "The reset token is missing."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password.")
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match."
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: searchParams.get("email") ?? "",
      token: searchParams.get("token") ?? "",
      newPassword: "",
      confirmPassword: ""
    }
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _, ...values }) => {
    setError(null);
    setMessage(null);

    try {
      const response = await authService.resetPassword(values);
      if (!response.success) {
        setError(response.message);
        return;
      }
      setMessage(response.message);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    }
  });

  return (
    <Stack component="form" spacing={2.25} onSubmit={onSubmit}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Reset password
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Choose a new password. The reset link expires after 30 minutes.
        </Typography>
      </Stack>

      {message && <Alert severity="success">{message}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Email"
            type="email"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            fullWidth
          />
        )}
      />
      <Controller
        name="token"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Reset token"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message || "Filled automatically from the email link."}
            fullWidth
          />
        )}
      />
      <Controller
        name="newPassword"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="New password"
            type="password"
            autoComplete="new-password"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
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
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={Boolean(fieldState.error)}
            helperText={fieldState.error?.message}
            fullWidth
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        startIcon={<LockResetRoundedIcon />}
        disabled={formState.isSubmitting || Boolean(message)}
      >
        {formState.isSubmitting ? "Resetting" : "Reset password"}
      </Button>

      {message && (
        <Link component={RouterLink} to="/login" fontWeight={800}>
          Continue to login
        </Link>
      )}
    </Stack>
  );
}
