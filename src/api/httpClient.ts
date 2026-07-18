import axios from "axios";
import { clearStoredToken, getStoredToken } from "../utils/storage";

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";

export const httpClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json"
  }
});

httpClient.interceptors.request.use((config) => {
  const token = getStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredToken();
      window.dispatchEvent(new CustomEvent("expense-tracker:unauthorized"));
    }

    return Promise.reject(error);
  }
);
