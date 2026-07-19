import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { useAuth } from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/formatters";

type Mode = "login" | "register";

export function MobileAuthPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("+63");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { verifyMobileLogin, verifyMobileRegistration } = useAuth();
  const navigate = useNavigate();

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setStep("request");
    setCode("");
    setMessage(null);
    setError(null);
  };

  const requestCode = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = mode === "register"
        ? await authService.requestMobileRegistrationCode({ fullName, phoneNumber })
        : await authService.requestMobileLoginCode({ phoneNumber });
      setMessage(response.message);
      setStep("verify");
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    } finally {
      setIsSubmitting(false);
    }
  };

  const verifyCode = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      if (mode === "register") {
        await verifyMobileRegistration({ phoneNumber, code });
      } else {
        await verifyMobileLogin({ phoneNumber, code });
      }
      navigate("/dashboard", { replace: true });
    } catch (reason) {
      setError(getApiErrorMessage(reason));
    } finally {
      setIsSubmitting(false);
    }
  };

  const phoneIsValid = /^\+[1-9]\d{7,14}$/.test(phoneNumber);
  const canRequest = phoneIsValid && (mode === "login" || fullName.trim().length >= 2);
  const canVerify = /^\d{4,10}$/.test(code);

  return (
    <Stack spacing={2.25}>
      <Stack spacing={0.5}>
        <Typography variant="h4" component="h1" fontWeight={900}>
          Continue with mobile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Receive a one-time verification code by SMS. Use E.164 format, such as +639171234567.
        </Typography>
      </Stack>

      <Tabs value={mode} onChange={(_, value: Mode) => changeMode(value)} variant="fullWidth">
        <Tab value="login" label="Login" />
        <Tab value="register" label="Register" />
      </Tabs>

      {message && <Alert severity="info">{message}</Alert>}
      {error && <Alert severity="error">{error}</Alert>}

      {step === "request" ? (
        <>
          {mode === "register" && (
            <TextField
              label="Full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              fullWidth
            />
          )}
          <TextField
            label="Mobile number"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value.replace(/\s/g, ""))}
            type="tel"
            autoComplete="tel"
            error={phoneNumber.length > 3 && !phoneIsValid}
            helperText="Include the country code and no spaces."
            fullWidth
          />
          <Button
            variant="contained"
            size="large"
            startIcon={<PhoneIphoneRoundedIcon />}
            disabled={!canRequest || isSubmitting}
            onClick={requestCode}
          >
            {isSubmitting ? "Sending" : "Send verification code"}
          </Button>
        </>
      ) : (
        <>
          <TextField
            label="Verification code"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            autoComplete="one-time-code"
            helperText={`Code sent for ${phoneNumber}`}
            fullWidth
          />
          <Button
            variant="contained"
            size="large"
            disabled={!canVerify || isSubmitting}
            onClick={verifyCode}
          >
            {isSubmitting ? "Verifying" : mode === "register" ? "Verify and register" : "Verify and login"}
          </Button>
          <Button variant="text" onClick={() => setStep("request")}>
            Change number or resend
          </Button>
        </>
      )}

      <Link component={RouterLink} to="/login" fontWeight={800}>
        <Stack direction="row" spacing={0.75} alignItems="center">
          <ArrowBackRoundedIcon fontSize="small" />
          <span>Back to email login</span>
        </Stack>
      </Link>
    </Stack>
  );
}
