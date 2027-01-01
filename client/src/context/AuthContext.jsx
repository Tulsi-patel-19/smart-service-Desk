import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { ApiError, setUnauthorizedHandler } from '../services/api';
import * as authService from '../services/authService';
import {
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from '../utils/authStorage';

const AuthContext = createContext(null);

function extractUser(response) {
  const user = response?.data?.user;
  return user && typeof user === 'object' ? user : null;
}

/**
 * Centralized authentication provider for Smart Service Desk.
 *
 * Agreed backend envelope:
 *   { success, message, data: { token, user } }
 *
 * MVP storage note:
 * JWT Bearer tokens are persisted in localStorage via utils/authStorage.js.
 * HttpOnly Secure cookies are recommended for production deployments.
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState(null);

  const clearSession = useCallback((notice = null) => {
    clearStoredToken();
    setCurrentUser(null);
    setAuthNotice(notice);
  }, []);

  const completeSession = useCallback((token, user) => {
    if (token) {
      setStoredToken(token);
    }
    setCurrentUser(user || null);
    setAuthNotice(null);
  }, []);

  // Register global 401 handler for expired/invalid tokens on protected requests.
  useEffect(() => {
    setUnauthorizedHandler((error) => {
      clearSession(
        error?.message || 'Your session has expired. Please sign in again.'
      );
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearSession]);

  // Restore session on initial mount if a stored token exists.
  useEffect(() => {
    let active = true;

    async function hydrateAuth() {
      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const response = await authService.getCurrentUser();
        const user = extractUser(response);

        if (!active) return;

        if (response?.success && user) {
          setCurrentUser(user);
          setAuthNotice(null);
        } else {
          clearSession('Your session could not be verified. Please sign in again.');
        }
      } catch (error) {
        if (!active) return;
        const message =
          error?.status === 401 || error?.status === 403
            ? 'Your session has expired. Please sign in again.'
            : error?.message || 'Unable to verify your session. Please sign in again.';
        clearSession(message);
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateAuth();

    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async ({ email, password }) => {
      setAuthNotice(null);
      const response = await authService.login({ email, password });

      if (!response?.success) {
        throw new ApiError({
          message: response?.message || 'Unable to sign in. Please try again.',
          code: 'AUTH_FAILED',
        });
      }

      const token = response?.data?.token;
      const user = extractUser(response);

      if (!token || !user) {
        throw new ApiError({
          message:
            'Server response is missing token or user data. Expected { success, message, data: { token, user } }.',
          code: 'INVALID_AUTH_RESPONSE',
        });
      }

      completeSession(token, user);
      return { token, user, message: response?.message };
    },
    [completeSession]
  );

  const register = useCallback(
    async ({ name, email, password }, { deferSession = false } = {}) => {
      setAuthNotice(null);
      const response = await authService.register({ name, email, password });

      if (!response?.success) {
        throw new ApiError({
          message: response?.message || 'Unable to create account. Please try again.',
          code: 'REGISTER_FAILED',
        });
      }

      const token = response?.data?.token || null;
      const user = extractUser(response);

      if (!deferSession && token && user) {
        completeSession(token, user);
      }

      return {
        token,
        user,
        message: response?.message || 'Account created successfully.',
      };
    },
    [completeSession]
  );

  const logout = useCallback(() => {
    clearSession(null);
  }, [clearSession]);

  const refreshCurrentUser = useCallback(async () => {
    const response = await authService.getCurrentUser();
    const user = extractUser(response);
    if (response?.success && user) {
      setCurrentUser(user);
      return user;
    }
    throw new ApiError({
      message: 'Unable to load current user details.',
      code: 'INVALID_USER_RESPONSE',
    });
  }, []);

  const refreshSession = useCallback(async () => {
    const response = await authService.refreshAuthToken();
    const token = response?.data?.token;
    const user = extractUser(response);
    if (response?.success && token && user) {
      completeSession(token, user);
      return { token, user };
    }
    throw new ApiError({
      message: 'Unable to refresh session.',
      code: 'INVALID_REFRESH_RESPONSE',
    });
  }, [completeSession]);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      loading,
      authNotice,
      clearAuthNotice,
      login,
      register,
      logout,
      completeSession,
      refreshCurrentUser,
      refreshSession,
    }),
    [
      currentUser,
      loading,
      authNotice,
      clearAuthNotice,
      login,
      register,
      logout,
      completeSession,
      refreshCurrentUser,
      refreshSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
