/**
 * Supabase Provider for React Native
 *
 * Provides Supabase client initialization and auth state management.
 * Uses expo-secure-store for secure token persistence.
 */

import { Env } from '@env';
import type { Session } from '@supabase/supabase-js';
import type { User } from '@vibefast/backend';
import * as Linking from 'expo-linking';
import type { ReactNode } from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  getSupabase,
  initSupabaseClient,
  type SupabaseClientType,
} from '@/api-client/supabase/client';

// Auth state interface
interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

// Context value interface
interface SupabaseContextValue extends AuthState {
  supabase: SupabaseClientType;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const defaultAuthState: AuthState = {
  session: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isInitialized: false,
};

const SupabaseContext = createContext<SupabaseContextValue | null>(null);

/**
 * Hook to access Supabase context
 * @throws Error if used outside SupabaseProvider
 */
export function useSupabase(): SupabaseContextValue {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error('useSupabase must be used within a SupabaseProvider');
  }
  return context;
}

/**
 * Hook to access just the auth state
 */
export function useSupabaseAuth(): AuthState {
  const { session, user, isLoading, isAuthenticated, isInitialized } =
    useSupabase();
  return { session, user, isLoading, isAuthenticated, isInitialized };
}

/**
 * Hook to access the Supabase client directly
 */
export function useSupabaseClient(): SupabaseClientType {
  const { supabase } = useSupabase();
  return supabase;
}

interface SupabaseProviderProps {
  children: ReactNode;
}

/**
 * Supabase provider that handles client initialization and auth state
 */
export function SupabaseProvider({ children }: SupabaseProviderProps) {
  const [authState, setAuthState] = useState<AuthState>(defaultAuthState);

  // Initialize Supabase client
  const supabase = useMemo(() => {
    if (Env.SUPABASE_URL && Env.SUPABASE_PUBLISHABLE_KEY) {
      return initSupabaseClient(Env.SUPABASE_URL, Env.SUPABASE_PUBLISHABLE_KEY);
    }
    return getSupabase();
  }, []);

  // Load user profile from database (non-blocking with timeout)
  const loadUserProfile = useCallback(
    async (userId: string): Promise<User | null> => {
      try {
        // Add timeout to prevent hanging
        const timeoutPromise = new Promise<null>((resolve) => {
          setTimeout(() => {
            console.warn('[SupabaseProvider] Profile load timed out');
            resolve(null);
          }, 5000);
        });

        const queryPromise = supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single()
          .then(({ data, error }) => {
            if (error) {
              console.error(
                '[SupabaseProvider] Failed to load user profile:',
                error.message,
              );
              return null;
            }
            return data;
          });

        return await Promise.race([queryPromise, timeoutPromise]);
      } catch (error) {
        console.error('[SupabaseProvider] Error loading user profile:', error);
        return null;
      }
    },
    [supabase],
  );

  // Refresh user data
  const refreshUser = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      const userProfile = await loadUserProfile(session.user.id);
      setAuthState((prev) => ({
        ...prev,
        user: userProfile,
      }));
    }
  }, [supabase, loadUserProfile]);

  // Sign out
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setAuthState({
      session: null,
      user: null,
      isLoading: false,
      isAuthenticated: false,
      isInitialized: true,
    });
  }, [supabase]);

  // Initialize auth state and listen for changes
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      console.log('[SupabaseProvider] Starting auth initialization...');
      try {
        // Get initial session
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        console.log('[SupabaseProvider] Got session:', {
          hasSession: !!session,
          userId: session?.user?.id,
          error: sessionError?.message,
        });

        if (!mounted) return;

        if (session?.user) {
          console.log(
            '[SupabaseProvider] Session found, setting authenticated state',
          );
          // Set authenticated state FIRST (don't wait for profile)
          setAuthState({
            session,
            user: null,
            isLoading: false,
            isAuthenticated: true,
            isInitialized: true,
          });

          // Load profile in background (non-blocking)
          loadUserProfile(session.user.id).then((userProfile) => {
            if (!mounted) return;
            console.log('[SupabaseProvider] Profile loaded:', !!userProfile);
            if (userProfile) {
              setAuthState((prev) => ({ ...prev, user: userProfile }));
            }
          });
        } else {
          setAuthState({
            session: null,
            user: null,
            isLoading: false,
            isAuthenticated: false,
            isInitialized: true,
          });
          console.log('[SupabaseProvider] Auth state set: not authenticated');
        }
      } catch (error) {
        console.error('[SupabaseProvider] Auth initialization error:', error);
        if (mounted) {
          setAuthState({
            session: null,
            user: null,
            isLoading: false,
            isAuthenticated: false,
            isInitialized: true,
          });
        }
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      console.log('[SupabaseProvider] Auth state changed:', event);

      if (event === 'SIGNED_IN' && session?.user) {
        console.log(
          '[SupabaseProvider] SIGNED_IN - setting authenticated state immediately',
        );
        // Set authenticated state FIRST (don't wait for profile)
        setAuthState({
          session,
          user: null,
          isLoading: false,
          isAuthenticated: true,
          isInitialized: true,
        });

        // Load profile in background (non-blocking)
        loadUserProfile(session.user.id).then((userProfile) => {
          if (!mounted) return;
          console.log(
            '[SupabaseProvider] Profile loaded in background:',
            !!userProfile,
          );
          if (userProfile) {
            setAuthState((prev) => ({ ...prev, user: userProfile }));
          }
        });
      } else if (event === 'SIGNED_OUT') {
        setAuthState({
          session: null,
          user: null,
          isLoading: false,
          isAuthenticated: false,
          isInitialized: true,
        });
      } else if (event === 'TOKEN_REFRESHED' && session) {
        setAuthState((prev) => ({
          ...prev,
          session,
        }));
      } else if (event === 'USER_UPDATED' && session?.user) {
        const userProfile = await loadUserProfile(session.user.id);
        if (!mounted) return;

        setAuthState((prev) => ({
          ...prev,
          session,
          user: userProfile,
        }));
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadUserProfile]);

  // Handle deep links for auth callbacks (email confirmation, OAuth, etc.)
  useEffect(() => {
    const handleDeepLink = async (event: { url: string }) => {
      const url = event.url;
      console.log('[SupabaseProvider] Received deep link:', url);

      try {
        // Parse the URL to extract auth tokens
        const parsedUrl = new URL(url);

        // Check if this is an auth callback
        if (parsedUrl.pathname.includes('auth/callback') || parsedUrl.hash) {
          // Extract tokens from hash fragment (used by Supabase)
          const hashParams = new URLSearchParams(parsedUrl.hash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          const type = hashParams.get('type');

          if (accessToken && refreshToken) {
            console.log('[SupabaseProvider] Setting session from deep link');
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (error) {
              console.error('[SupabaseProvider] Error setting session:', error);
            }
          } else if (type === 'recovery') {
            // Handle password recovery deep link
            console.log(
              '[SupabaseProvider] Password recovery deep link detected',
            );
          }
        }
      } catch (error) {
        console.error('[SupabaseProvider] Error handling deep link:', error);
      }
    };

    // Handle initial URL (app opened via deep link)
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink({ url });
      }
    });

    // Listen for subsequent deep links
    const subscription = Linking.addEventListener('url', handleDeepLink);

    return () => {
      subscription.remove();
    };
  }, [supabase]);

  const contextValue = useMemo<SupabaseContextValue>(
    () => ({
      ...authState,
      supabase,
      refreshUser,
      signOut,
    }),
    [authState, supabase, refreshUser, signOut],
  );

  return (
    <SupabaseContext.Provider value={contextValue}>
      {children}
    </SupabaseContext.Provider>
  );
}
