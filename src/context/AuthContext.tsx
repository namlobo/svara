import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerCitizen,
  updateUserName,
} from '../lib/auth';
import { initializeDemoData, resetDemoData } from '../lib/demoData';
import {
  DEFAULT_SETTINGS,
  getStorageHealth,
  getStoredSettings,
  saveStoredSettings,
  StorageHealth,
} from '../lib/storage';
import { ToastItem, User, UserSettings } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  settings: UserSettings;
  storageHealth: StorageHealth;
  toasts: ToastItem[];
  login: (email: string, password: string) => { success: boolean; user?: User; error?: string };
  register: (params: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => { success: boolean; user?: User; error?: string };
  logout: () => void;
  updateProfileName: (name: string) => { success: boolean; error?: string };
  updateSettings: (partial: Partial<UserSettings>) => void;
  resetDemo: () => { preservedUserCount: number; preservedComplaintCount: number };
  addToast: (type: ToastItem['type'], message: string) => void;
  removeToast: (id: string) => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [storageHealth, setStorageHealth] = useState<StorageHealth>({
    available: true,
    corruptedKeys: [],
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const applyTheme = useCallback((theme: UserSettings['theme']) => {
    if (typeof document === 'undefined') return;
    if (theme === 'high-contrast') {
      document.documentElement.classList.add('theme-high-contrast');
    } else {
      document.documentElement.classList.remove('theme-high-contrast');
    }
  }, []);

  const refreshUser = useCallback(() => {
    const health = getStorageHealth();
    setStorageHealth(health);
    initializeDemoData();
    const activeUser = getCurrentUser();
    setUser(activeUser);
    const loadedSettings = getStoredSettings();
    setSettings(loadedSettings);
    applyTheme(loadedSettings.theme);
  }, [applyTheme]);

  useEffect(() => {
    refreshUser();
    setLoading(false);
  }, [refreshUser]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastItem['type'], message: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      window.setTimeout(() => {
        removeToast(id);
      }, 4500);
    },
    [removeToast]
  );

  const login = useCallback((email: string, password: string) => {
    const result = loginUser(email, password);
    if (result.success && result.user) {
      setUser(result.user);
    }
    return result;
  }, []);

  const register = useCallback(
    (params: {
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => {
      const result = registerCitizen(params);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    },
    []
  );

  const logout = useCallback(() => {
    logoutUser();
    setUser(null);
  }, []);

  const updateProfileName = useCallback(
    (name: string) => {
      if (!user) return { success: false, error: 'You are not signed in.' };
      const result = updateUserName(user.id, name);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return { success: result.success, error: result.error };
    },
    [user]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      setSettings((prev) => {
        const next: UserSettings = { ...prev, ...partial };
        try {
          saveStoredSettings(next);
          applyTheme(next.theme);
        } catch (err) {
          addToast(
            'error',
            err instanceof Error ? err.message : 'Could not save settings.'
          );
        }
        return next;
      });
    },
    [addToast, applyTheme]
  );

  const resetDemo = useCallback(() => {
    const result = resetDemoData();
    const health = getStorageHealth();
    setStorageHealth(health);
    setUser(getCurrentUser());
    return result;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        settings,
        storageHealth,
        toasts,
        login,
        register,
        logout,
        updateProfileName,
        updateSettings,
        resetDemo,
        addToast,
        removeToast,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
