import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AuthExpiredError, getMe, registerAuthHandlers } from './api';
import { config } from './config';
import { MOCK_USER } from './mock/mockData';
import type { Filters, GetMeResponse, Profile, UserInfo } from './types';

const TOKEN_STORAGE_KEY = 'jobmatch_id_token';
const USER_STORAGE_KEY = 'jobmatch_user';

interface GoogleCredentialResponse {
  credential: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: {
            client_id: string;
            callback: (res: GoogleCredentialResponse) => void;
            auto_select?: boolean;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              width?: number;
            },
          ) => void;
          prompt: (cb?: (notification: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

function decodeJwtPayload(token: string): UserInfo | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    const parsed = JSON.parse(json) as { email?: string; name?: string; picture?: string };
    return {
      email: parsed.email || '',
      name: parsed.name || 'User',
      picture: parsed.picture,
    };
  } catch {
    return null;
  }
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: UserInfo | null;
  me: GetMeResponse | null;
  authError: string | null;
  loginDemo: () => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  setProfile: (profile: Profile) => void;
  setFilters: (filters: Filters) => void;
  handleAuthExpired: (message?: string) => void;
  renderGoogleButton: (el: HTMLElement | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [user, setUser] = useState<UserInfo | null>(() => {
    const raw = sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserInfo;
    } catch {
      return null;
    }
  });
  const [me, setMe] = useState<GetMeResponse | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(Boolean(token));
  const [authError, setAuthError] = useState<string | null>(null);

  const tokenRef = useRef<string | null>(token);
  tokenRef.current = token;

  const pendingRefreshResolver = useRef<((tok: string | null) => void) | null>(null);

  const clearSession = useCallback((errorMsg?: string) => {
    tokenRef.current = null;
    setToken(null);
    setUser(null);
    setMe(null);
    setAuthError(errorMsg ?? null);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(USER_STORAGE_KEY);
    // Clear cached apply kits on logout
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith('jobmatch_kit_')) {
        sessionStorage.removeItem(key);
      }
    });
  }, []);

  const logout = useCallback(() => {
    if (!config.useMock && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.disableAutoSelect();
      } catch {
        // ignore
      }
    }
    clearSession();
  }, [clearSession]);

  const handleAuthExpired = useCallback(
    (message = 'Your session expired. Please sign in again.') => {
      clearSession(message);
    },
    [clearSession],
  );

  const loadMe = useCallback(async () => {
    setIsInitializing(true);
    try {
      const data = await getMe();
      setMe(data);
      setAuthError(null);
    } catch (err) {
      if (err instanceof AuthExpiredError) {
        clearSession(err.message);
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to load your account.',
        );
      }
    } finally {
      setIsInitializing(false);
    }
  }, [clearSession]);

  const handleCredential = useCallback(
    (credential: string) => {
      tokenRef.current = credential;
      setToken(credential);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, credential);

      const decoded = decodeJwtPayload(credential);
      if (decoded) {
        setUser(decoded);
        sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(decoded));
      }

      if (pendingRefreshResolver.current) {
        pendingRefreshResolver.current(credential);
        pendingRefreshResolver.current = null;
        return;
      }

      void loadMe();
    },
    [loadMe],
  );

  const refreshIdToken = useCallback(async (): Promise<string | null> => {
    if (config.useMock) {
      return tokenRef.current;
    }
    if (!window.google?.accounts?.id) {
      return null;
    }

    return new Promise<string | null>((resolve) => {
      const timeout = window.setTimeout(() => {
        if (pendingRefreshResolver.current) {
          pendingRefreshResolver.current = null;
          resolve(null);
        }
      }, 6000);

      pendingRefreshResolver.current = (newToken) => {
        window.clearTimeout(timeout);
        resolve(newToken);
      };

      try {
        window.google!.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            window.clearTimeout(timeout);
            pendingRefreshResolver.current = null;
            resolve(null);
          }
        });
      } catch {
        window.clearTimeout(timeout);
        pendingRefreshResolver.current = null;
        resolve(null);
      }
    });
  }, []);

  useEffect(() => {
    registerAuthHandlers(() => tokenRef.current, refreshIdToken);
  }, [refreshIdToken]);

  // Initialize GIS script when available (real mode)
  const gisInitialized = useRef(false);
  const ensureGisInitialized = useCallback(() => {
    if (config.useMock || gisInitialized.current) return;
    if (!window.google?.accounts?.id || !config.googleClientId) return;

    window.google.accounts.id.initialize({
      client_id: config.googleClientId,
      callback: (res) => {
        if (res.credential) {
          handleCredential(res.credential);
        }
      },
      auto_select: false,
    });
    gisInitialized.current = true;
  }, [handleCredential]);

  const renderGoogleButton = useCallback(
    (el: HTMLElement | null) => {
      if (!el || config.useMock) return;

      const tryRender = () => {
        if (!window.google?.accounts?.id) return false;
        ensureGisInitialized();
        el.innerHTML = '';
        window.google.accounts.id.renderButton(el, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          width: 280,
        });
        return true;
      };

      if (!tryRender()) {
        const timer = window.setInterval(() => {
          if (tryRender()) {
            window.clearInterval(timer);
          }
        }, 250);
        window.setTimeout(() => window.clearInterval(timer), 8000);
      }
    },
    [ensureGisInitialized],
  );

  // Restore session on mount
  useEffect(() => {
    if (tokenRef.current) {
      void loadMe();
    } else {
      setIsInitializing(false);
    }
  }, [loadMe]);

  const loginDemo = useCallback(async () => {
    const demoToken = 'mock-demo-id-token';
    tokenRef.current = demoToken;
    setToken(demoToken);
    setUser(MOCK_USER);
    sessionStorage.setItem(TOKEN_STORAGE_KEY, demoToken);
    sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(MOCK_USER));
    await loadMe();
  }, [loadMe]);

  const setProfile = useCallback((profile: Profile) => {
    setMe((prev) =>
      prev
        ? { ...prev, has_profile: true, profile }
        : {
            ok: true,
            email: user?.email || '',
            name: profile.full_name || user?.name || '',
            has_profile: true,
            profile,
            filters: null,
          },
    );
  }, [user]);

  const setFilters = useCallback((filters: Filters) => {
    setMe((prev) => (prev ? { ...prev, filters } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(token),
        isInitializing,
        user,
        me,
        authError,
        loginDemo,
        logout,
        refreshMe: loadMe,
        setProfile,
        setFilters,
        handleAuthExpired,
        renderGoogleButton,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
