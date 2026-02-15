import { useEffect, useRef } from 'react';

import { transformUser } from '@/features/authentication/services';
import { useAuthClientStore } from '@/lib/state';
import { useSupabaseAuth } from '@/providers';

/**
 * AuthWatcher component that observes Supabase authentication state
 * and updates the client-side auth store for onAuthStateChanged functionality.
 *
 * This component should be rendered at the root level of the app.
 *
 * Note: Device grants functionality is added by CLI when payments feature is installed.
 */
export const AuthWatcher = () => {
  const { user, isAuthenticated, isLoading } = useSupabaseAuth();
  const { setAuthState } = useAuthClientStore();
  const previousAuthSnapshotRef = useRef<{
    userId: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
  }>({
    userId: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Sync Supabase auth into your client store
  useEffect(() => {
    console.log('[AuthWatcher] Syncing auth state:', {
      user: user?.id,
      isAuthenticated,
      isLoading,
    });

    const transformedUser = transformUser(user);
    const userId = transformedUser?.id ?? null;
    const snapshot = previousAuthSnapshotRef.current;
    const hasChanges =
      snapshot.userId !== userId ||
      snapshot.isAuthenticated !== isAuthenticated ||
      snapshot.isLoading !== isLoading;

    if (!hasChanges) {
      console.log('[AuthWatcher] No changes, skipping update');
      return;
    }

    console.log('[AuthWatcher] Updating client store:', {
      userId,
      isAuthenticated,
      isLoading,
    });

    previousAuthSnapshotRef.current = {
      userId,
      isAuthenticated,
      isLoading,
    };

    setAuthState(transformedUser, isAuthenticated, isLoading);
  }, [user, isAuthenticated, isLoading, setAuthState]);

  // This component doesn't render anything
  return null;
};
