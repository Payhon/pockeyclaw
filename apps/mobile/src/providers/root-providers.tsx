import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner-native';

import { AuthWatcher } from '@/features/authentication/components/auth-watcher';

import { SplashScreenProvider } from './splash-screen-provider';
// import { PaymentInitializer } from '@/features/payments';
import { SupabaseProvider } from './supabase-provider';
import { TelemetryProvider } from './telemetry-provider';
import { AppThemeProvider } from './theme-provider';

// Create a client outside of the component to avoid recreating on every render
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
    },
  },
});

interface RootProvidersProps {
  children: ReactNode;
}

/**
 * Root providers that compose all app-level providers in the correct order
 * This keeps the app layout file clean and prevents Fast Refresh issues
 */
export function RootProviders({ children }: RootProvidersProps) {
  return (
    <TelemetryProvider>
      <QueryClientProvider client={queryClient}>
        <SupabaseProvider>
          <SplashScreenProvider>
            <AppThemeProvider>
              <BottomSheetModalProvider>
                <AuthWatcher />
                {/* <PaymentInitializer /> */}
                {children}
                <Toaster
                  position="top-center"
                  visibleToasts={3}
                  closeButton={false}
                  swipeToDismissDirection="up"
                  gap={8}
                />
              </BottomSheetModalProvider>
            </AppThemeProvider>
          </SplashScreenProvider>
        </SupabaseProvider>
      </QueryClientProvider>
    </TelemetryProvider>
  );
}
