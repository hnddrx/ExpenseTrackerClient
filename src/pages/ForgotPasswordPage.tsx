import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import MarkEmailReadRoundedIcon from "@mui/icons-material/MarkEmailReadRounded";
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
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address.")
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" }
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    setMessage(null);

    try {
      const response = await authService.forgotPassword(values);
      setMessage(response.message);
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    }
  });

  return (
    <Stack component="form" spacing={2.5} onSubmit={onSubmit}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Forgot password
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Enter your email and we will send a time-limited reset link.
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
            autoComplete="email"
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
        startIcon={<MarkEmailReadRoundedIcon />}
        disabled={formState.isSubmitting}
      >
        {formState.isSubmitting ? "Sending" : "Send reset link"}
      </Button>

      <Link component={RouterLink} to="/login" fontWeight={800}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <ArrowBackRoundedIcon fontSize="small" />
          <span>Back to login</span>
        </Stack>
      </Link>
    </Stack>
  );
}
