'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useThemeStore, useCheckoutStore, useCartStore } from '@/stores';
import { TARGET_AUTH_STORAGE_KEY } from '@/stores/persist-storage';
import { SessionBootstrap } from '@/components/auth/session-bootstrap';

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  });

function ThemeInitializer() {
  const isDark = useThemeStore((s) => s.isDark);

  useEffect(() => {
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  useEffect(() => {
    function syncAccount(event: StorageEvent) {
      if (event.key !== TARGET_AUTH_STORAGE_KEY && event.key !== null) return;
      const auth = useAuthStore.getState();
      if (!auth.user) return;
      try {
        const nextId = event.newValue && JSON.parse(event.newValue)?.state?.user?.id;
        if (nextId === auth.user.id) return;
        if (nextId) {
          // Do not overwrite the new tab's account with a persisted logout.
          queryClient.clear();
          useCheckoutStore.getState().resetCheckout();
          useCartStore.getState().clearCart();
          window.location.reload();
          return;
        }
      } catch {
        // A corrupt session cannot establish the previous identity.
      }
      auth.logout();
    }
    window.addEventListener('storage', syncAccount);
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
        if (previous.user && previous.user.id !== state.user?.id) {
          useCheckoutStore.getState().resetCheckout();
          useCartStore.getState().clearCart();
        }
        if (
          state.user?.id !== previous.user?.id ||
          (previous.isAuthenticated && !state.isAuthenticated)
        )
          queryClient.clear();
      });
    return () => {
      unsubscribe();
      window.removeEventListener('storage', syncAccount);
    };
  }, [queryClient]);
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeInitializer />
      <SessionBootstrap />
      {children}
    </QueryClientProvider>
  );
}
