import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { queryClient } from "./api/queryClient";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import { ColorModeProvider } from "./contexts/ColorModeContext";
import { PreferencesProvider } from "./contexts/PreferencesContext";
import { PwaInstallProvider } from "./contexts/PwaInstallContext";
import { AppErrorBoundary } from "./components/AppErrorBoundary";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js");
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ColorModeProvider>
            <PreferencesProvider>
              <PwaInstallProvider>
                <BrowserRouter>
                  <App />
                </BrowserRouter>
              </PwaInstallProvider>
            </PreferencesProvider>
          </ColorModeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  </StrictMode>
);
