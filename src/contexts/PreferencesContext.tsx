import type { PropsWithChildren } from "react";
import { Fragment, createContext, useMemo, useState } from "react";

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

export const currencyOptions: CurrencyOption[] = [
  { code: "USD", label: "US Dollar", locale: "en-US", symbol: "$" },
  { code: "PHP", label: "Philippine Peso", locale: "en-PH", symbol: "₱" },
  { code: "EUR", label: "Euro", locale: "en-IE", symbol: "€" },
  { code: "GBP", label: "British Pound", locale: "en-GB", symbol: "£" },
  { code: "JPY", label: "Japanese Yen", locale: "ja-JP", symbol: "¥" },
  { code: "AUD", label: "Australian Dollar", locale: "en-AU", symbol: "A$" },
  { code: "CAD", label: "Canadian Dollar", locale: "en-CA", symbol: "C$" },
  { code: "SGD", label: "Singapore Dollar", locale: "en-SG", symbol: "S$" },
  { code: "AED", label: "UAE Dirham", locale: "en-AE", symbol: "د.إ" },
  { code: "INR", label: "Indian Rupee", locale: "en-IN", symbol: "₹" }
];

const currencyKey = "expense-tracker:currency";
const profileImageKey = "expense-tracker:profile-image";

function getInitialCurrency(): CurrencyCode {
  const saved = localStorage.getItem(currencyKey) as CurrencyCode | null;
  return currencyOptions.some((option) => option.code === saved) ? saved! : "USD";
}

function getInitialProfileImage() {
  return localStorage.getItem(profileImageKey);
}

type PreferencesContextValue = {
  currency: CurrencyCode;
  currencyOption: CurrencyOption;
  setCurrency: (currency: CurrencyCode) => void;
  profileImage: string | null;
  setProfileImage: (image: string | null) => void;
};

export const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export function PreferencesProvider({ children }: PropsWithChildren) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(getInitialCurrency);
  const [profileImage, setProfileImageState] = useState<string | null>(getInitialProfileImage);

  const setCurrency = (nextCurrency: CurrencyCode) => {
    localStorage.setItem(currencyKey, nextCurrency);
    setCurrencyState(nextCurrency);
  };

  const setProfileImage = (image: string | null) => {
    if (image) {
      localStorage.setItem(profileImageKey, image);
    } else {
      localStorage.removeItem(profileImageKey);
    }

    setProfileImageState(image);
  };

  const value = useMemo<PreferencesContextValue>(
    () => ({
      currency,
      currencyOption:
        currencyOptions.find((option) => option.code === currency) ?? currencyOptions[0],
      setCurrency,
      profileImage,
      setProfileImage
    }),
    [currency, profileImage]
  );

  return (
    <PreferencesContext.Provider value={value}>
      <Fragment key={currency}>{children}</Fragment>
    </PreferencesContext.Provider>
  );
}
