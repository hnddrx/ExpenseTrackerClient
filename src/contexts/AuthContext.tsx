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
  RegisterUserDto
} from "../types/auth";
import { authService } from "../services/authService";
import { getUserFromToken, isTokenExpired } from "../utils/jwt";
import {
  clearActiveUserScope,
  clearLegacyGlobalPreferences,
  clearStoredToken,
  getStoredToken,
  setActiveUserScope,
  setStoredToken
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
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getInitialState(): AuthState {
  clearLegacyGlobalPreferences();
  const token = getStoredToken();

  if (!token || isTokenExpired(token)) {
    clearStoredToken();
    clearActiveUserScope();
    return { token: null, user: null };
  }

  const user = getUserFromToken(token);
  setActiveUserScope(user);

  return { token, user };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AuthState>(() => getInitialState());
  const [isAuthReady] = useState(true);

  const applyAuthenticatedToken = useCallback((token: string, fallbackEmail?: string) => {
    const decodedUser = getUserFromToken(token);
    const user = decodedUser
      ? { ...decodedUser, email: decodedUser.email ?? fallbackEmail?.trim().toLowerCase() }
      : fallbackEmail
        ? { email: fallbackEmail.trim().toLowerCase() }
        : null;
    setStoredToken(token);
    setActiveUserScope(user);
    setState({ token, user });
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    clearActiveUserScope();
    setState({ token: null, user: null });
  }, []);

  useEffect(() => {
    window.addEventListener("expense-tracker:unauthorized", logout);
    return () => window.removeEventListener("expense-tracker:unauthorized", logout);
  }, [logout]);

  const login = useCallback(
    async (payload: LoginUserDto) => {
      const response = await authService.login(payload);

      if (!response.success || !response.token) {
        throw new Error(response.message || "Login failed.");
      }

      applyAuthenticatedToken(response.token, payload.email);
      return response;
    },
    [applyAuthenticatedToken]
  );

  const register = useCallback(
    async (payload: RegisterUserDto) => {
      const response = await authService.register(payload);

      if (response.success && response.token) {
        applyAuthenticatedToken(response.token, payload.email);
      }

      return response;
    },
    [applyAuthenticatedToken]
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
      logout
    }),
    [isAuthReady, isAuthenticated, login, logout, register, state]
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
