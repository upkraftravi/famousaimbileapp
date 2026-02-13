import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { User, UserRole } from '@/lib/types';
import {
  authApi, userApi,
  getAccessToken, getRefreshToken, setTokens, clearTokens, onAuthExpired,
} from '@/lib/api';
import { toast } from '@/hooks/use-toast';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  sendOtp: (email: string) => Promise<boolean>;
  verifyOtp: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    role: null,
    isLoading: true,
  });
  const logoutCalledRef = useRef(false);

  // ── Force-logout handler (called by API interceptor on 401) ─────────
  const logout = useCallback(() => {
    if (logoutCalledRef.current) return;
    logoutCalledRef.current = true;
    clearTokens();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      role: null,
      isLoading: false,
    });
    setTimeout(() => { logoutCalledRef.current = false; }, 500);
  }, []);

  // Subscribe to 401 events from the API layer
  useEffect(() => {
    const unsub = onAuthExpired(() => {
      logout();
    });
    return unsub;
  }, [logout]);

  // ── Bootstrap: validate existing token on mount ─────────────────────
  useEffect(() => {
    async function bootstrap() {
      const token = getAccessToken();
      if (!token) {
        setState(s => ({ ...s, isLoading: false }));
        return;
      }

      try {
        // Validate token by fetching current user
        const user = await authApi.getMe();
        setState({
          user,
          token,
          isAuthenticated: true,
          role: user.category as UserRole,
          isLoading: false,
        });
        localStorage.setItem('auth_user', JSON.stringify(user));
      } catch {
        // Token invalid — try refresh
        const rt = getRefreshToken();
        if (rt) {
          try {
            const refreshResult = await authApi.refreshToken(rt);
            if (refreshResult.token) {
              setTokens(refreshResult.token, refreshResult.refreshToken || rt);
              const user = await authApi.getMe();
              setState({
                user,
                token: refreshResult.token,
                isAuthenticated: true,
                role: user.category as UserRole,
                isLoading: false,
              });
              localStorage.setItem('auth_user', JSON.stringify(user));
              return;
            }
          } catch {
            // Refresh also failed
          }
        }

        // Fall back to cached user data if available
        const cached = localStorage.getItem('auth_user');
        if (cached) {
          try {
            const user = JSON.parse(cached) as User;
            setState({
              user,
              token,
              isAuthenticated: true,
              role: user.category as UserRole,
              isLoading: false,
            });
            return;
          } catch {
            // Invalid cache
          }
        }

        clearTokens();
        setState(s => ({ ...s, isLoading: false }));
      }
    }

    bootstrap();
  }, []);

  // ── Send OTP ────────────────────────────────────────────────────────
  const sendOtp = useCallback(async (email: string): Promise<boolean> => {
    try {
      const result = await authApi.sendOtp(email);
      if (result.success) {
        toast({ title: 'Code Sent', description: 'Check your email for the verification code.' });
        return true;
      }
      toast({ title: 'Error', description: result.message || 'Failed to send code.', variant: 'destructive' });
      return false;
    } catch (err) {
      toast({ title: 'Error', description: 'Unable to send verification code. Please try again.', variant: 'destructive' });
      return false;
    }
  }, []);

  // ── Verify OTP ──────────────────────────────────────────────────────
  const verifyOtp = useCallback(async (email: string, otp: string): Promise<boolean> => {
    try {
      const { token, refreshToken, user } = await authApi.verifyOtp(email, otp);

      setTokens(token, refreshToken);
      localStorage.setItem('auth_user', JSON.stringify(user));

      setState({
        user,
        token,
        isAuthenticated: true,
        role: user.category as UserRole,
        isLoading: false,
      });

      toast({ title: 'Welcome!', description: `Signed in as ${user.username}` });
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid code';
      toast({ title: 'Verification Failed', description: message, variant: 'destructive' });
      return false;
    }
  }, []);

  // ── Update user profile ─────────────────────────────────────────────
  const updateUser = useCallback(async (data: Partial<User>) => {
    if (!state.user) return;
    try {
      const updated = await userApi.update(state.user._id, data);
      localStorage.setItem('auth_user', JSON.stringify(updated));
      setState(prev => ({ ...prev, user: updated }));
      toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
    } catch (err) {
      // Optimistic fallback: update locally even if API fails
      const merged = { ...state.user, ...data };
      localStorage.setItem('auth_user', JSON.stringify(merged));
      setState(prev => ({ ...prev, user: merged }));
    }
  }, [state.user]);

  // ── Refresh user data from server ───────────────────────────────────
  const refreshUser = useCallback(async () => {
    try {
      const user = await authApi.getMe();
      localStorage.setItem('auth_user', JSON.stringify(user));
      setState(prev => ({ ...prev, user }));
    } catch {
      // Silent fail
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, sendOtp, verifyOtp, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
