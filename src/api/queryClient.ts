import { QueryClient } from "@tanstack/react-query";
import axios from "axios";

function shouldRetry(failureCount: number, error: unknown) {
  if (failureCount >= 2) {
    return false;
  }

  if (!axios.isAxiosError(error)) {
    return failureCount < 1;
  }

  const status = error.response?.status;
  return !status || status === 408 || status === 429 || status >= 500;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      retry: shouldRetry,
      retryDelay: (attempt) => Math.min(750 * 2 ** attempt, 4_000)
    },
    mutations: {
      retry: false
    }
  }
});
