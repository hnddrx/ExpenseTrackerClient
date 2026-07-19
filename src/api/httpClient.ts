import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { AuthResponseDto } from "../types/auth";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const apiBaseUrl = configuredBaseUrl.replace(/\/$/, "");

const webClientHeaders = {
  "Content-Type": "application/json",
  "X-ExpenseTracker-Client": "Web"
};

let accessToken: string | null = null;
let refreshRequest: Promise<AuthResponseDto | null> | null = null;

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _expenseTrackerRetry?: boolean;
};

function notifyAuthenticationChanged(token: string | null) {
  window.dispatchEvent(
    new CustomEvent("expense-tracker:authentication-changed", {
      detail: { token }
    })
  );
}

export function setAccessToken(token: string | null) {
  accessToken = token;
  notifyAuthenticationChanged(token);
}

export function getAccessToken() {
  return accessToken;
}

const sessionClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: webClientHeaders
});

export async function restoreWebSession() {
  if (!refreshRequest) {
    refreshRequest = sessionClient
      .post<AuthResponseDto>("/Auth/web/refresh")
      .then(({ data }) => {
        if (!data.success || !data.token) {
          setAccessToken(null);
          return null;
        }

        setAccessToken(data.token);
        return data;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

export async function closeWebSession() {
  try {
    await sessionClient.post("/Auth/web/logout");
  } finally {
    setAccessToken(null);
  }
}

export const httpClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: webClientHeaders
});

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryableRequestConfig | undefined;
    const requestUrl = request?.url?.toLowerCase() ?? "";
    const isAuthenticationRequest = requestUrl.includes("/auth/");

    if (
      error.response?.status === 401 &&
      request &&
      !request._expenseTrackerRetry &&
      !isAuthenticationRequest
    ) {
      request._expenseTrackerRetry = true;
      const response = await restoreWebSession();

      if (response?.token) {
        request.headers.Authorization = `Bearer ${response.token}`;
        return httpClient(request);
      }
    }

    if (error.response?.status === 401 && !isAuthenticationRequest) {
      setAccessToken(null);
    }

    return Promise.reject(error);
  }
);
