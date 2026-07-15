import type { PropsWithChildren } from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

export type PwaInstallResult = "accepted" | "dismissed" | "ios-instructions" | "unavailable" | "installed";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type PwaInstallContextValue = {
  canInstall: boolean;
  isInstalled: boolean;
  isIos: boolean;
  isSupported: boolean;
  requestInstall: () => Promise<PwaInstallResult>;
};

export const PwaInstallContext = createContext<PwaInstallContextValue | undefined>(undefined);

function detectStandalone() {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || navigatorWithStandalone.standalone === true;
}

function detectIos() {
  const platform = navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(platform);
}

export function PwaInstallProvider({ children }: PropsWithChildren) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => detectStandalone());
  const isIos = useMemo(() => detectIos(), []);
  const isSupported = "serviceWorker" in navigator;

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = () => setIsInstalled(detectStandalone());
    mediaQuery.addEventListener?.("change", handleDisplayModeChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
      mediaQuery.removeEventListener?.("change", handleDisplayModeChange);
    };
  }, []);

  const requestInstall = useCallback(async (): Promise<PwaInstallResult> => {
    if (isInstalled) {
      return "installed";
    }

    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;

      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }

      return choice.outcome;
    }

    if (isIos) {
      return "ios-instructions";
    }

    return "unavailable";
  }, [deferredPrompt, isInstalled, isIos]);

  const value = useMemo<PwaInstallContextValue>(
    () => ({
      canInstall: Boolean(deferredPrompt) || (isIos && !isInstalled),
      isInstalled,
      isIos,
      isSupported,
      requestInstall
    }),
    [deferredPrompt, isInstalled, isIos, isSupported, requestInstall]
  );

  return <PwaInstallContext.Provider value={value}>{children}</PwaInstallContext.Provider>;
}
