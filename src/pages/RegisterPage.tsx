import PersonAddIcon from "@mui/icons-material/PersonAdd";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/formatters";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .regex(/[a-z]/, "Password must contain a lowercase letter.")
    .regex(/[A-Z]/, "Password must contain an uppercase letter.")
    .regex(/[0-9]/, "Password must contain a number.")
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const { register } = useAuth();

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: ""
    }
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerMessage(null);
    setIsSuccess(false);

    try {
      const response = await register(values);
      setIsSuccess(response.success);
      setServerMessage(response.message);

      if (response.success) {
        reset();
      }
    } catch (error) {
      setServerMessage(getApiErrorMessage(error));
    }
  });

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Register
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Create your ExpenseTracker Pro account.
        </Typography>
      </Stack>

      {serverMessage && (
        <Alert severity={isSuccess ? "success" : "error"}>{serverMessage}</Alert>
      )}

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
        startIcon={<PersonAddIcon />}
        disabled={isSubmitting}
      >
        {isSubmitting ? "Creating account" : "Register"}
      </Button>

      <Typography variant="body2" color="text.secondary">
        Already registered?{" "}
        <Link component={RouterLink} to="/login" fontWeight={800}>
          Login
        </Link>
      </Typography>
    </Stack>
  );
}
