"use client";

/**
 * Shared email/password session for the whole app.
 *
 * The access token lives in localStorage. Every privileged API call sends it
 * as a bearer token; the FastAPI dependencies are the security boundary.
 * `isStaff` is only for showing or hiding admin UI.
 */
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiError, getMe, login as loginRequest, setToken, signup as signupRequest, TOKEN_KEY } from "./api";
import type { AuthUser } from "./types";
import { isStaffRole } from "./types";

export interface UseAuthResult {
  user: AuthUser | null;
  loading: boolean;
  isStaff: boolean;
  isAdmin: boolean;
  error: string | null;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<UseAuthResult | null>(null);

function useAuthState(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      // Defer so the effect does not set state in the same turn it runs.
      const idle = window.setTimeout(() => {
        if (!cancelled) setLoading(false);
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(idle);
      };
    }
    void (async () => {
      try {
        const me = await getMe();
        if (!cancelled) setUser(me);
      } catch {
        setToken(null);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const applySession = useCallback((token: string, next: AuthUser) => {
    setToken(token);
    setUser(next);
    setError(null);
    return next;
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      setError(null);
      try {
        const result = await loginRequest(email, password);
        return applySession(result.accessToken, result.user);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Sign-in failed.";
        setError(message);
        throw err;
      }
    },
    [applySession],
  );

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      setError(null);
      try {
        const result = await signupRequest(email, password, displayName);
        return applySession(result.accessToken, result.user);
      } catch (err) {
        const message = err instanceof ApiError ? err.message : "Could not create the account.";
        setError(message);
        throw err;
      }
    },
    [applySession],
  );

  const signOut = useCallback(async () => {
    setToken(null);
    setUser(null);
  }, []);

  return useMemo(
    () => ({
      user,
      loading,
      isStaff: Boolean(user?.active) && isStaffRole(user?.role),
      isAdmin: Boolean(user?.active) && user?.role === "admin",
      error,
      signInWithEmail,
      signUp,
      signOut,
    }),
    [user, loading, error, signInWithEmail, signUp, signOut],
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const value = useAuthState();
  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): UseAuthResult {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth() must be used inside <AuthProvider> (see app/layout.tsx).");
  }
  return ctx;
}
