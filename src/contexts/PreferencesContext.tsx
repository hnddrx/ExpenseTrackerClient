import type { PropsWithChildren } from "react";
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useAuthContext } from "./AuthContext";
import {
  getUserScopedItem,
  removeUserScopedItem,
  setUserScopedItem,
  type UserStorageIdentity
} from "../utils/storage";

export type CurrencyCode =
  | "USD"
  | "PHP"
  | "EUR"
  | "GBP"
  | "JPY"
  | "AUD"
  | "CAD"
  | "SGD"
  | "AED"
  | "INR";

export type CurrencyOption = {
  code: CurrencyCode;
  label: string;
  locale: string;
  symbol: string;
};

export type DashboardWidgetKey =
  | "balanceOverview"
  | "quickActions"
  | "metrics"
  | "budgetPulse"
  | "upcomingPayments"
  | "goalProgress"
  | "cashFlow"
  | "categoryBreakdown"
  | "recentActivity"
  | "smartSnapshot";

export type DashboardWidgetPreferences = Record<DashboardWidgetKey, boolean>;

export const currencyOptions: CurrencyOption[] = [
  { code: "PHP", label: "Philippine Peso", locale: "en-PH", symbol: "₱" },
  { code: "USD", label: "US Dollar", locale: "en-US", symbol: "$" },
  { code: "EUR", label: "Euro", locale: "en-IE", symbol: "€" },
  { code: "GBP", label: "British Pound", locale: "en-GB", symbol: "£" },
  { code: "JPY", label: "Japanese Yen", locale: "ja-JP", symbol: "¥" },
  { code: "AUD", label: "Australian Dollar", locale: "en-AU", symbol: "A$" },
  { code: "CAD", label: "Canadian Dollar", locale: "en-CA", symbol: "C$" },
  { code: "SGD", label: "Singapore Dollar", locale: "en-SG", symbol: "S$" },
  { code: "AED", label: "UAE Dirham", locale: "en-AE", symbol: "د.إ" },
  { code: "INR", label: "Indian Rupee", locale: "en-IN", symbol: "₹" }
];

const keys = {
  currency: "currency",
  profileImage: "profile-image",
  displayName: "display-name",
  onboardingCompleted: "onboarding-completed-v1",
  showFinanceAssistant: "show-finance-assistant",
  dashboardWidgets: "dashboard-widgets"
} as const;

export const defaultDashboardWidgets: DashboardWidgetPreferences = {
  balanceOverview: true,
  quickActions: true,
  metrics: true,
  budgetPulse: true,
  upcomingPayments: true,
  goalProgress: false,
  cashFlow: true,
  categoryBreakdown: true,
  recentActivity: true,
  smartSnapshot: false
};

function readCurrency(identity?: UserStorageIdentity): CurrencyCode {
  const saved = getUserScopedItem(keys.currency, identity) as CurrencyCode | null;
  return currencyOptions.some((option) => option.code === saved) ? saved! : "USD";
}

function readBoolean(
  key: string,
  fallback: boolean,
  identity?: UserStorageIdentity
) {
  const saved = getUserScopedItem(key, identity);
  return saved === null ? fallback : saved === "true";
}

function readWidgets(identity?: UserStorageIdentity): DashboardWidgetPreferences {
  try {
    const saved = JSON.parse(
      getUserScopedItem(keys.dashboardWidgets, identity) ?? "null"
    ) as Partial<DashboardWidgetPreferences> | null;

    return { ...defaultDashboardWidgets, ...(saved ?? {}) };
  } catch {
    return defaultDashboardWidgets;
  }
}

type PreferencesContextValue = {
  currency: CurrencyCode;
  currencyOption: CurrencyOption;
  setCurrency: (currency: CurrencyCode) => void;
  profileImage: string | null;
  setProfileImage: (image: string | null) => void;
  displayName: string | null;
  setDisplayName: (name: string | null) => void;
  onboardingCompleted: boolean;
  setOnboardingCompleted: (completed: boolean) => void;
  showFinanceAssistant: boolean;
  setShowFinanceAssistant: (show: boolean) => void;
  dashboardWidgets: DashboardWidgetPreferences;
  setDashboardWidget: (key: DashboardWidgetKey, visible: boolean) => void;
  setDashboardWidgets: (widgets: DashboardWidgetPreferences) => void;
  initializeNewUserPreferences: (email: string, displayName: string) => void;
  resetPreferences: () => void;
};

export const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const { user } = useAuthContext();
  const userIdentity = user?.email ?? user?.userId ?? null;
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [profileImage, setProfileImageState] = useState<string | null>(null);
  const [displayName, setDisplayNameState] = useState<string | null>(null);
  const [onboardingCompleted, setOnboardingCompletedState] = useState(true);
  const [showFinanceAssistant, setShowFinanceAssistantState] = useState(true);
  const [dashboardWidgets, setDashboardWidgetsState] =
    useState<DashboardWidgetPreferences>(defaultDashboardWidgets);

  useEffect(() => {
    if (!userIdentity) {
      setCurrencyState("USD");
      setProfileImageState(null);
      setDisplayNameState(null);
      setOnboardingCompletedState(true);
      setShowFinanceAssistantState(true);
      setDashboardWidgetsState(defaultDashboardWidgets);
      return;
    }

    setCurrencyState(readCurrency(user));
    setProfileImageState(getUserScopedItem(keys.profileImage, user));
    setDisplayNameState(getUserScopedItem(keys.displayName, user));
    setOnboardingCompletedState(
      readBoolean(keys.onboardingCompleted, true, user)
    );
    setShowFinanceAssistantState(
      readBoolean(keys.showFinanceAssistant, true, user)
    );
    setDashboardWidgetsState(readWidgets(user));
  }, [user, userIdentity]);

  const setCurrency = useCallback(
    (nextCurrency: CurrencyCode) => {
      if (!userIdentity) return;
      setUserScopedItem(keys.currency, nextCurrency, user);
      setCurrencyState(nextCurrency);
    },
    [user, userIdentity]
  );

  const setProfileImage = useCallback(
    (image: string | null) => {
      if (!userIdentity) return;

      if (image) {
        setUserScopedItem(keys.profileImage, image, user);
      } else {
        removeUserScopedItem(keys.profileImage, user);
      }

      setProfileImageState(image);
    },
    [user, userIdentity]
  );

  const setDisplayName = useCallback(
    (name: string | null) => {
      if (!userIdentity) return;
      const normalizedName = name?.trim() || null;

      if (normalizedName) {
        setUserScopedItem(keys.displayName, normalizedName, user);
      } else {
        removeUserScopedItem(keys.displayName, user);
      }

      setDisplayNameState(normalizedName);
    },
    [user, userIdentity]
  );

  const setOnboardingCompleted = useCallback(
    (completed: boolean) => {
      if (!userIdentity) return;
      setUserScopedItem(keys.onboardingCompleted, String(completed), user);
      setOnboardingCompletedState(completed);
    },
    [user, userIdentity]
  );

  const setShowFinanceAssistant = useCallback(
    (show: boolean) => {
      if (!userIdentity) return;
      setUserScopedItem(keys.showFinanceAssistant, String(show), user);
      setShowFinanceAssistantState(show);
    },
    [user, userIdentity]
  );

  const setDashboardWidget = useCallback(
    (key: DashboardWidgetKey, visible: boolean) => {
      if (!userIdentity) return;

      setDashboardWidgetsState((current) => {
        const next = { ...current, [key]: visible };
        setUserScopedItem(keys.dashboardWidgets, JSON.stringify(next), user);
        return next;
      });
    },
    [user, userIdentity]
  );


  const setDashboardWidgets = useCallback(
    (widgets: DashboardWidgetPreferences) => {
      if (!userIdentity) return;
      setUserScopedItem(keys.dashboardWidgets, JSON.stringify(widgets), user);
      setDashboardWidgetsState(widgets);
    },
    [user, userIdentity]
  );

  const initializeNewUserPreferences = useCallback(
    (email: string, nextDisplayName: string) => {
      const identity = email.trim().toLowerCase();
      setUserScopedItem(keys.currency, "USD", identity);
      setUserScopedItem(keys.displayName, nextDisplayName.trim(), identity);
      setUserScopedItem(keys.onboardingCompleted, "false", identity);
      setUserScopedItem(keys.showFinanceAssistant, "true", identity);
      setUserScopedItem(
        keys.dashboardWidgets,
        JSON.stringify(defaultDashboardWidgets),
        identity
      );

      setCurrencyState("USD");
      setDisplayNameState(nextDisplayName.trim());
      setProfileImageState(null);
      setOnboardingCompletedState(false);
      setShowFinanceAssistantState(true);
      setDashboardWidgetsState(defaultDashboardWidgets);
    },
    []
  );

  const resetPreferences = useCallback(() => {
    if (!userIdentity) return;

    Object.values(keys).forEach((key) => removeUserScopedItem(key, user));
    removeUserScopedItem("report-chart-settings", user);
    setCurrencyState("USD");
    setProfileImageState(null);
    setDisplayNameState(null);
    setOnboardingCompletedState(true);
    setShowFinanceAssistantState(true);
    setDashboardWidgetsState(defaultDashboardWidgets);
  }, [user, userIdentity]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      currency,
      currencyOption:
        currencyOptions.find((option) => option.code === currency) ??
        currencyOptions[0],
      setCurrency,
      profileImage,
      setProfileImage,
      displayName,
      setDisplayName,
      onboardingCompleted,
      setOnboardingCompleted,
      showFinanceAssistant,
      setShowFinanceAssistant,
      dashboardWidgets,
      setDashboardWidget,
      setDashboardWidgets,
      initializeNewUserPreferences,
      resetPreferences
    }),
    [
      currency,
      dashboardWidgets,
      displayName,
      initializeNewUserPreferences,
      onboardingCompleted,
      profileImage,
      resetPreferences,
      setCurrency,
      setDashboardWidget,
      setDashboardWidgets,
      setDisplayName,
      setOnboardingCompleted,
      setProfileImage,
      setShowFinanceAssistant,
      showFinanceAssistant
    ]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
