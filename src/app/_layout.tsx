import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { Stack } from 'expo-router';

import { CartProvider } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS === 'web' || !supabase) {
      return;
    }

    const client = supabase;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="category/[id]" options={{ headerShown: true }} />
        <Stack.Screen name="cart" options={{ headerShown: true, title: 'Your Cart' }} />
        <Stack.Screen name="signup" options={{ headerShown: true, title: 'Account' }} />
        <Stack.Screen name="profile" options={{ headerShown: true, title: 'Profile' }} />
      </Stack>
    </CartProvider>
  );
}
