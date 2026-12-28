import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { User } from '@supabase/supabase-js';

import { useCart } from '@/context/CartContext';
import { supabase, supabaseConfigError } from '../../utils/supabase';

type ProfileErrorKind = 'config' | 'network' | 'auth' | null;

function getInitials(fullName: string | null, email: string | undefined): string {
  if (fullName && fullName.trim().length > 0) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email && email.length > 0) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'CS';
}

function formatCreatedAt(value: string | undefined): string {
  if (!value) {
    return 'Not available';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function ProfileScreen() {
  const router = useRouter();
  const { clearCart } = useCart();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ProfileErrorKind>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const loadUser = useCallback(
    async (isActive: () => boolean) => {
      if (isActive()) {
        setLoading(true);
        setErrorMessage(null);
        setErrorKind(null);
        setUser(null);
        setSignOutError(null);
      }

      if (!supabase) {
        if (isActive()) {
          setErrorKind('config');
          setErrorMessage(
            supabaseConfigError ?? 'Supabase client is not configured.'
          );
          setLoading(false);
        }
        return;
      }

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (!isActive()) {
          return;
        }

        if (sessionError) {
          setErrorKind('auth');
          setErrorMessage(
            sessionError.message || 'Could not read the current session.'
          );
          setLoading(false);
          return;
        }

        if (!session) {
          router.replace('/signup');
          return;
        }

        // Server-confirmed user lookup after confirming a session exists
        const { data: userData, error: userError } =
          await supabase.auth.getUser();

        if (!isActive()) {
          return;
        }

        if (userError || !userData.user) {
          const isNetworkError =
            userError?.message?.toLowerCase().includes('network') ||
            userError?.message?.toLowerCase().includes('fetch');
          setErrorKind(isNetworkError ? 'network' : 'auth');
          setErrorMessage(
            userError?.message ||
              'Your session is no longer valid. Please sign in again.'
          );
          setUser(null);
          setLoading(false);
          return;
        }

        setUser(userData.user);
      } catch (err) {
        if (!isActive()) {
          return;
        }
        setUser(null);
        setErrorKind('network');
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Network error while verifying your profile.'
        );
      } finally {
        if (isActive()) {
          setLoading(false);
        }
      }
    },
    [router]
  );

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadUser(() => active);
      return () => {
        active = false;
      };
    }, [loadUser])
  );

  const handleSignOut = async () => {
    if (signingOut || !supabase) {
      return;
    }

    setSigningOut(true);
    setSignOutError(null);
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        setSignOutError(error.message || 'Could not sign out. Please try again.');
        return;
      }

      // Clear profile state and in-memory cart to avoid exposing previous user's items
      setUser(null);
      clearCart();
      router.replace('/signup');
    } catch (err) {
      setSignOutError(
        err instanceof Error
          ? err.message
          : 'Network error while signing out. Please try again.'
      );
    } finally {
      setSigningOut(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#EA580C" />
          <Text style={styles.stateText}>Checking your session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage || !user) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <View style={styles.centerState}>
          <Text style={styles.errorTitle}>
            {errorKind === 'config'
              ? 'Configuration required'
              : errorKind === 'network'
              ? 'Unable to reach server'
              : 'Session expired'}
          </Text>
          <Text style={styles.stateText}>
            {errorMessage ?? 'Please sign in to view your profile.'}
          </Text>

          <View style={styles.buttonGroup}>
            {errorKind === 'network' && (
              <Pressable
                style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                onPress={() => loadUser(() => true)}
                accessibilityRole="button"
                accessibilityLabel="Retry loading profile"
              >
                <Text style={styles.primaryButtonText}>Retry</Text>
              </Pressable>
            )}

            <Pressable
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
              onPress={() => router.replace('/signup')}
              accessibilityRole="button"
              accessibilityLabel="Go to sign in"
            >
              <Text style={styles.secondaryButtonText}>Go to Sign In</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
              onPress={() => router.replace('/')}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
            >
              <Text style={styles.linkButtonText}>Back to Home</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const rawFullName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : null;
  const displayName =
    rawFullName && rawFullName.trim().length > 0
      ? rawFullName.trim()
      : 'CampusStore Student';
  const initials = getInitials(rawFullName, user.email);
  const memberSince = formatCreatedAt(user.created_at);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{user.email ?? 'No email available'}</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account created</Text>
            <Text style={styles.infoValue}>{memberSince}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Session status</Text>
            <Text style={styles.infoBadge}>Verified</Text>
          </View>
        </View>

        <Text style={styles.disclaimer}>
          Profile name is read from user metadata for display only, not authorization.
        </Text>

        {signOutError && (
          <View style={styles.signOutErrorBox}>
            <Text style={styles.signOutErrorText}>{signOutError}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            onPress={() => router.replace('/')}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityLabel="Back to Home catalogue"
          >
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              signingOut && styles.disabled,
              pressed && !signingOut && styles.pressed,
            ]}
            onPress={handleSignOut}
            disabled={signingOut}
            accessibilityRole="button"
            accessibilityLabel="Log out"
          >
            {signingOut ? (
              <ActivityIndicator color="#B91C1C" />
            ) : (
              <Text style={styles.logoutText}>Log Out</Text>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#18181B',
    textAlign: 'center',
  },
  stateText: {
    marginTop: 8,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonGroup: {
    marginTop: 20,
    width: '100%',
    gap: 10,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FACC15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#18181B',
  },
  name: {
    fontSize: 22,
    fontWeight: '800',
    color: '#18181B',
    textAlign: 'center',
  },
  email: {
    marginTop: 4,
    fontSize: 14,
    color: '#6B7280',
  },
  infoCard: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#18181B',
  },
  infoBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: '#166534',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  disclaimer: {
    marginTop: 12,
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 17,
  },
  signOutErrorBox: {
    marginTop: 14,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
  },
  signOutErrorText: {
    fontSize: 13,
    color: '#991B1B',
    textAlign: 'center',
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#18181B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
  },
  linkButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  linkButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#B91C1C',
  },
  disabled: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.75,
  },
});
