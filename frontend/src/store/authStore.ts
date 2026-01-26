import { create } from 'zustand';
import { User, AuthTokens } from '@/types';
import { authApi } from '@/api/auth.api';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (employeeId: string, password: string, isAdmin?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  setTokens: (tokens: AuthTokens) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tokens: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (employeeId: string, password: string, isAdmin = false) => {
    try {
      let authResponse;
      
      if (isAdmin) {
        authResponse = await authApi.adminLogin(employeeId, password);
      } else {
        authResponse = await authApi.employeeLogin(employeeId, password);
      }

      const { user, tokens } = authResponse;

      // Save to localStorage
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      // Update state
      set({
        user,
        tokens,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear localStorage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');

      // Reset state
      set({
        user: null,
        tokens: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  setUser: (user: User) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },

  setTokens: (tokens: AuthTokens) => {
    localStorage.setItem('accessToken', tokens.accessToken);
    localStorage.setItem('refreshToken', tokens.refreshToken);
    set({ tokens });
  },

  initialize: async () => {
    try {
      // Check if user is logged in
      const accessToken = localStorage.getItem('accessToken');
      const userStr = localStorage.getItem('user');

      if (!accessToken || !userStr) {
        set({ isLoading: false, isAuthenticated: false });
        return;
      }

      const user = JSON.parse(userStr);

      // Verify token is still valid
      try {
        const currentUser = await authApi.getCurrentUser();
        set({
          user: currentUser,
          tokens: {
            accessToken,
            refreshToken: localStorage.getItem('refreshToken') || '',
          },
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        // Token is invalid, clear everything
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        set({ isLoading: false, isAuthenticated: false });
      }
    } catch (error) {
      console.error('Initialize error:', error);
      set({ isLoading: false, isAuthenticated: false });
    }
  },
}));