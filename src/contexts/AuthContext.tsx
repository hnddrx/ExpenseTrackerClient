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
import { getUserFromToken, isTokenExpired } from "../utils/jwt";
import { setAccessToken } from "../api/httpClient";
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

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>({ token: null, user: null });
  const [isAuthReady, setIsAuthReady] = useState(false);

  const clearSession = useCallback(() => {
    queryClient.clear();
    clearActiveUserScope();
    setState({ token: null, user: null });
  }, []);

  useEffect(() => {
    let isMounted = true;
    clearLegacyGlobalPreferences();
    clearLegacyStoredAuthToken();

    const handleAuthenticationChanged = (event: Event) => {
      const token = (event as CustomEvent<{ token: string | null }>).detail.token;

      if (!token || isTokenExpired(token)) {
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

    void authService.restoreSession().finally(() => {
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
  }, [clearSession]);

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

  const isAuthenticated = Boolean(
    state.token && state.user && !isTokenExpired(state.token)
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      isAuthenticated,
      isAuthReady,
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
