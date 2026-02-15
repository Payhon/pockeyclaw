import { create } from 'zustand';

import type { User } from '@/core/auth/auth-service';

/**
 * Client-side authentication state slice
 * This slice tracks the current authentication state and user data
 * to enable the onAuthStateChanged functionality in the Supabase auth adapter
 */
interface AuthClientState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setAuthState: (
    user: User | null,
    isAuthenticated: boolean,
    isLoading: boolean,
  ) => void;
  clearAuthState: () => void;
}

export const useAuthClientStore = create<AuthClientState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,

  setAuthState: (user, isAuthenticated, isLoading) =>
    set({ currentUser: user, isAuthenticated, isLoading }),

  clearAuthState: () =>
    set({ currentUser: null, isAuthenticated: false, isLoading: false }),
}));
