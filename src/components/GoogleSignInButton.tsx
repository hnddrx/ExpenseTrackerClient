import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState } from "react";

type GoogleCredentialResponse = {
  credential?: string;
};

type GoogleAccounts = {
  id: {
    initialize: (options: {
      client_id: string;
      callback: (response: GoogleCredentialResponse) => void;
    }) => void;
    renderButton: (
      parent: HTMLElement,
      options: Record<string, string | number>
    ) => void;
  };
};

declare global {
  interface Window {
    google?: { accounts: GoogleAccounts };
  }
}

type GoogleSignInButtonProps = {
  onCredential: (credential: string) => Promise<void>;
};

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as
  | string
  | undefined;

export function GoogleSignInButton({ onCredential }: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(googleClientId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!googleClientId) {
      return;
    }

    let active = true;

    const renderButton = () => {
      if (!active || !window.google || !containerRef.current) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (!response.credential) {
            setError("Google did not return a sign-in credential.");
            return;
          }

          setError(null);
          void onCredential(response.credential).catch((reason: unknown) => {
            setError(reason instanceof Error ? reason.message : "Google sign-in failed.");
          });
        }
      });

      containerRef.current.replaceChildren();
      window.google.accounts.id.renderButton(containerRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        logo_alignment: "left",
        width: Math.min(containerRef.current.clientWidth || 360, 400)
      });
      setIsLoading(false);
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (window.google) {
      renderButton();
    } else if (existingScript) {
      existingScript.addEventListener("load", renderButton, { once: true });
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", renderButton, { once: true });
      script.addEventListener(
        "error",
        () => {
          if (active) {
            setError("Google sign-in could not be loaded.");
            setIsLoading(false);
          }
        },
        { once: true }
      );
      document.head.appendChild(script);
    }

    return () => {
      active = false;
      existingScript?.removeEventListener("load", renderButton);
    };
  }, [onCredential]);

  if (!googleClientId) {
    return (
      <Button variant="outlined" size="large" disabled fullWidth>
        Google sign-in requires VITE_GOOGLE_CLIENT_ID
      </Button>
    );
  }

  return (
    <Stack spacing={1} alignItems="center">
      {isLoading && <CircularProgress size={24} />}
      <Stack ref={containerRef} width="100%" alignItems="center" />
      {error && (
        <Typography variant="caption" color="error">
          {error}
        </Typography>
      )}
    </Stack>
  );
}
