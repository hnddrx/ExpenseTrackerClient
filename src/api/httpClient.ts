import axios, {
  AxiosError,
  isAxiosError,
  type InternalAxiosRequestConfig
} from "axios";
import type { AuthResponseDto } from "../types/auth";
import { isTokenExpired } from "../utils/jwt";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const apiBaseUrl = configuredBaseUrl.replace(/\/$/, "");

const webClientHeaders = {
  "Content-Type": "application/json",
  "X-ExpenseTracker-Client": "Web"
};

const accessTokenSessionKey = "expense-tracker:web-access-token";

function readSessionAccessToken() {
  try {
    return window.sessionStorage.getItem(accessTokenSessionKey);
  } catch {
    return null;
  }
}

function persistSessionAccessToken(token: string | null) {
  try {
    if (token) {
      window.sessionStorage.setItem(accessTokenSessionKey, token);
    } else {
      window.sessionStorage.removeItem(accessTokenSessionKey);
    }
  } catch {
    // Keep the token in memory when session storage is unavailable.
  }
}

let accessToken: string | null = readSessionAccessToken();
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

function isDefinitiveSessionRejection(error: unknown) {
  if (!isAxiosError(error)) {
    return false;
  }

  return error.response?.status === 401 || error.response?.status === 403;
}

export function setAccessToken(token: string | null) {
  // Keep an expired access token long enough to identify the current user while
  // the refresh-cookie flow recovers the session. Expiry alone is not logout.
  accessToken = token;
  persistSessionAccessToken(accessToken);
  notifyAuthenticationChanged(accessToken);
}

export function getAccessToken() {
  return accessToken;
}

const sessionClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  timeout: 15_000,
  headers: webClientHeaders
});

async function requestFreshWebSession() {
  const { data } = await sessionClient.post<AuthResponseDto>("/Auth/web/refresh");

  if (!data.success || !data.token || isTokenExpired(data.token)) {
    setAccessToken(null);
    return null;
  }

  setAccessToken(data.token);
  return data;
}

export async function restoreWebSession(forceRefresh = false) {
  if (!forceRefresh && accessToken && !isTokenExpired(accessToken)) {
    return {
      success: true,
      message: "Session restored from this browser tab.",
      token: accessToken
    } satisfies AuthResponseDto;
  }

  if (!refreshRequest) {
    refreshRequest = requestFreshWebSession()
      .catch((error: unknown) => {
        // Only an explicit 401/403 from the refresh endpoint means the session
        // is no longer valid. Network interruptions and temporary server errors
        // must not silently sign the user out.
        if (isDefinitiveSessionRejection(error)) {
          setAccessToken(null);
          return null;
        }

        throw error;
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
  timeout: 30_000,
  headers: webClientHeaders
});

httpClient.interceptors.request.use((config) => {
  if (accessToken && !isTokenExpired(accessToken)) {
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

      try {
        const response = await restoreWebSession(true);

        if (response?.token) {
          request.headers.Authorization = `Bearer ${response.token}`;
          return httpClient(request);
        }
      } catch {
        // A transient refresh failure should leave the session visible. The
        // original request may fail, but the user is not redirected to login.
      }
    }

    return Promise.reject(error);
  }
);
