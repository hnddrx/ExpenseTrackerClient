import type { PropsWithChildren } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import type {
  AuthResponseDto,
  AuthUser,
  LoginUserDto,
  MobileCodeVerificationDto,
  RegisterUserDto
} from "../types/auth";
import { authService } from "../services/authService";
import { getUserFromToken } from "../utils/jwt";
import { getAccessToken, setAccessToken } from "../api/httpClient";
import { queryClient } from "../api/queryClient";
import {
  clearActiveUserScope,
  clearLegacyGlobalPreferences,
  clearLegacyStoredAuthToken,
  setActiveUserScope,
} from "../utils/storage";

type AuthState = {
  token: string | null;
  user: AuthUser | null;
};

type AuthContextValue = AuthState & {
  isAuthenticated: boolean;
  isAuthReady: boolean;
  isSessionRefreshing: boolean;
  login: (payload: LoginUserDto) => Promise<AuthResponseDto>;
  register: (payload: RegisterUserDto) => Promise<AuthResponseDto>;
  googleSignIn: (idToken: string) => Promise<AuthResponseDto>;
  verifyMobileRegistration: (
    payload: MobileCodeVerificationDto
  ) => Promise<AuthResponseDto>;
  verifyMobileLogin: (
    payload: MobileCodeVerificationDto
  ) => Promise<AuthResponseDto>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function stateFromToken(token: string | null): AuthState {
  if (!token) {
    return { token: null, user: null };
  }

  return { token, user: getUserFromToken(token) };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>(() => stateFromToken(getAccessToken()));
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSessionRefreshing, setIsSessionRefreshing] = useState(false);

  const clearSession = useCallback(() => {
    queryClient.clear();
    clearActiveUserScope();
    setState({ token: null, user: null });
  }, []);

  const refreshSession = useCallback(async (forceRefresh = true) => {
    setIsSessionRefreshing(true);

    try {
      return await authService.restoreSession(forceRefresh);
    } finally {
      setIsSessionRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    clearLegacyGlobalPreferences();
    clearLegacyStoredAuthToken();

    const handleAuthenticationChanged = (event: Event) => {
      const token = (event as CustomEvent<{ token: string | null }>).detail.token;

      if (!token) {
        clearSession();
        return;
      }

      const user = getUserFromToken(token);
      setActiveUserScope(user);
      setState({ token, user });
    };

    window.addEventListener(
      "expense-tracker:authentication-changed",
      handleAuthenticationChanged
    );

    void refreshSession(false)
      .catch(() => {
        // Preserve the last known session during temporary connectivity issues.
        // A definitive refresh rejection dispatches a null token and clears it.
      })
      .finally(() => {
        if (isMounted) {
          setIsAuthReady(true);
        }
      });

    return () => {
      isMounted = false;
      window.removeEventListener(
        "expense-tracker:authentication-changed",
        handleAuthenticationChanged
      );
    };
  }, [clearSession, refreshSession]);

  useEffect(() => {
    if (!state.token || !state.user?.expiresAt) {
      return;
    }

    const refreshLeadTime = 90_000;
    const delay = Math.max(state.user.expiresAt - Date.now() - refreshLeadTime, 5_000);
    const timer = window.setTimeout(() => {
      void refreshSession(true).catch(() => undefined);
    }, delay);

    const refreshWhenReturning = () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      const expiresSoon = (state.user?.expiresAt ?? 0) - Date.now() <= 120_000;
      if (expiresSoon) {
        void refreshSession(true).catch(() => undefined);
      }
    };

    const refreshWhenOnline = () => {
      void refreshSession(true).catch(() => undefined);
    };

    document.addEventListener("visibilitychange", refreshWhenReturning);
    window.addEventListener("focus", refreshWhenReturning);
    window.addEventListener("online", refreshWhenOnline);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshWhenReturning);
      window.removeEventListener("focus", refreshWhenReturning);
      window.removeEventListener("online", refreshWhenOnline);
    };
  }, [refreshSession, state.token, state.user?.expiresAt]);

  const acceptAuthentication = useCallback((response: AuthResponseDto) => {
    if (!response.success || !response.token) {
      throw new Error(response.message || "Authentication failed.");
    }

    const user = getUserFromToken(response.token);
    setAccessToken(response.token);
    setActiveUserScope(user);
    setState({ token: response.token, user });

    return response;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const login = useCallback(
    async (payload: LoginUserDto) => {
      const response = await authService.login(payload);
      return acceptAuthentication(response);
    },
    [acceptAuthentication]
  );

  const register = useCallback(
    async (payload: RegisterUserDto) => {
      const response = await authService.register(payload);
      return acceptAuthentication(response);
    },
    [acceptAuthentication]
  );

  const googleSignIn = useCallback(
    async (idToken: string) => {
      const response = await authService.googleSignIn({ idToken });
      return acceptAuthentication(response);
    },
    [acceptAuthentication]
  );

  const verifyMobileRegistration = useCallback(
    async (payload: MobileCodeVerificationDto) => {
      const response = await authService.verifyMobileRegistration(payload);
      return acceptAuthentication(response);
    },
    [acceptAuthentication]
  );

  const verifyMobileLogin = useCallback(
    async (payload: MobileCodeVerificationDto) => {
      const response = await authService.verifyMobileLogin(payload);
      return acceptAuthentication(response);
    },
    [acceptAuthentication]
  );

  // Access-token expiry starts the refresh workflow; it is not itself a logout
  // event. The session ends only when the refresh endpoint explicitly rejects it.
  const isAuthenticated = Boolean(state.token && state.user);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated,
      isAuthReady,
      isSessionRefreshing,
      login,
      register,
      googleSignIn,
      verifyMobileRegistration,
      verifyMobileLogin,
      logout
    }),
    [
      googleSignIn,
      isAuthReady,
      isAuthenticated,
      isSessionRefreshing,
      login,
      logout,
      register,
      state,
      verifyMobileLogin,
      verifyMobileRegistration
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used inside AuthProvider.");
  }

  return context;
}
