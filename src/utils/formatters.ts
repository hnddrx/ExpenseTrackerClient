import axios from "axios";
import dayjs from "dayjs";
import type { ProblemDetails } from "../types/api";
import { currencyOptions, type CurrencyCode } from "../contexts/PreferencesContext";

const currencyKey = "expense-tracker:currency";

export function getSelectedCurrency(): CurrencyCode {
  const saved = localStorage.getItem(currencyKey) as CurrencyCode | null;
  return currencyOptions.some((option) => option.code === saved) ? saved! : "USD";
}

export function formatCurrency(value: number, currency = getSelectedCurrency()) {
  const option = currencyOptions.find((item) => item.code === currency) ?? currencyOptions[0];

  return new Intl.NumberFormat(option.locale, {
    style: "currency",
    currency: option.code,
    maximumFractionDigits: option.code === "JPY" ? 0 : 2
  }).format(value ?? 0);
}

export function formatPercent(value: number) {
  return `${Number.isFinite(value) ? value.toFixed(1) : "0.0"}%`;
}

export function formatDate(value: string) {
  return dayjs(value).format("MMM D, YYYY");
}

export function formatMonth(year: number, month: number) {
  return dayjs(`${year}-${String(month).padStart(2, "0")}-01`).format("MMMM YYYY");
}

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as (ProblemDetails & { message?: string }) | undefined;

    if (data && "message" in data && typeof data.message === "string") {
      return data.message;
    }

    if (data?.detail) {
      return data.detail;
    }

    if (data?.errors) {
      const firstError = Object.values(data.errors).flat()[0];

      if (firstError) {
        return firstError;
      }
    }

    if (data?.title) {
      return data.title;
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}
