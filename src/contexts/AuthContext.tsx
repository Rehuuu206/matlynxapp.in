import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, AuthState } from '@/types';
import {
  getCurrentUser,
  loginUser,
  loginWithGoogle as loginWithGoogleStorage,
  logoutUser,
  registerUser,
  setCurrentUser,
} from '@/lib/storage';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => { success: boolean; error?: string };
  loginWithGoogle: (email: string) => { success: boolean; user?: User; error?: string };
  register: (user: User) => { success: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Read the saved session synchronously so guards do not flash a redirect on first paint.
  const [authState, setAuthState] = useState<AuthState>(() => {
    const user = getCurrentUser();
    return { user, isAuthenticated: Boolean(user) };
  });

  const login = (email: string, password: string) => {
    const result = loginUser(email, password);
    if (result.success && result.user) {
      setAuthState({ user: result.user, isAuthenticated: true });
    }
    return result;
  };

  const loginWithGoogle = (email: string) => {
    const result = loginWithGoogleStorage(email);
    if (result.success && result.user) {
      setAuthState({ user: result.user, isAuthenticated: true });
    }
    return result;
  };

  const register = (user: User) => {
    const result = registerUser(user);
    if (result.success) {
      // Auto-login after registration, with or without a password.
      setCurrentUser(user);
      setAuthState({ user, isAuthenticated: true });
    }
    return result;
  };

  const logout = () => {
    logoutUser();
    setAuthState({ user: null, isAuthenticated: false });
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, loginWithGoogle, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
