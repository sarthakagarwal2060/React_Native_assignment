import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase, supabaseConfigError } from '../../utils/supabase';

type AuthMode = 'signin' | 'signup';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    // Clear stale password fields and feedback when switching modes
    setPassword('');
    setConfirmPassword('');
    setErrorMessage(null);
    setInfoMessage(null);
  };

  const validate = (): { trimmedName: string; trimmedEmail: string } | null => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (mode === 'signup' && !trimmedName) {
      setErrorMessage('Please enter your full name.');
      return null;
    }

    if (!trimmedEmail) {
      setErrorMessage('Please enter your email address.');
      return null;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return null;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return null;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setErrorMessage('Password must be at least 8 characters long.');
        return null;
      }
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match.');
        return null;
      }
    }

    return { trimmedName, trimmedEmail };
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    setErrorMessage(null);
    setInfoMessage(null);

    const validated = validate();
    if (!validated) {
      return;
    }

    if (!supabase) {
      setErrorMessage(
        supabaseConfigError ?? 'Authentication service is not configured.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: validated.trimmedEmail,
          password,
          options: {
            data: {
              full_name: validated.trimmedName,
            },
          },
        });

        if (error) {
          setErrorMessage(error.message || 'Could not create account.');
          return;
        }

        // Only treat a response with a real session as signed in
        if (data.session) {
          setPassword('');
          setConfirmPassword('');
          router.replace('/profile');
          return;
        }

        setPassword('');
        setConfirmPassword('');
        setInfoMessage(
          'Account created, but no active session was returned. Check your email to confirm your account before signing in.'
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: validated.trimmedEmail,
          password,
        });

        if (error) {
          setErrorMessage(error.message || 'Invalid email or password.');
          return;
        }

        if (!data.session) {
          setErrorMessage('Sign-in did not return an active session.');
          return;
        }

        setPassword('');
        setConfirmPassword('');
        router.replace('/profile');
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Network error. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen
        options={{ title: mode === 'signup' ? 'Create Account' : 'Sign In' }}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'signup' ? 'Join CampusStore' : 'Welcome back'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'signup'
                ? 'Create a student account to view your CampusStore profile.'
                : 'Sign in with your CampusStore account credentials.'}
            </Text>
          </View>

          <View style={styles.modeSwitch} accessibilityRole="tablist">
            <Pressable
              style={[styles.modeTab, mode === 'signin' && styles.modeTabActive]}
              onPress={() => switchMode('signin')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'signin' }}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'signin' && styles.modeTabTextActive,
                ]}
              >
                Sign In
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}
              onPress={() => switchMode('signup')}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === 'signup' }}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'signup' && styles.modeTabTextActive,
                ]}
              >
                Sign Up
              </Text>
            </Pressable>
          </View>

          <View style={styles.form}>
            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  textContentType="name"
                  editable={!submitting}
                  accessibilityLabel="Full name"
                />
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="you@campus.edu"
                placeholderTextColor="#9CA3AF"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="emailAddress"
                editable={!submitting}
                accessibilityLabel="Email address"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder={
                  mode === 'signup' ? 'Minimum 8 characters' : 'Enter your password'
                }
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                textContentType={mode === 'signup' ? 'newPassword' : 'password'}
                editable={!submitting}
                accessibilityLabel="Password"
              />
            </View>

            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.label}>Confirm Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#9CA3AF"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  editable={!submitting}
                  accessibilityLabel="Confirm password"
                />
              </View>
            )}

            {errorMessage && (
              <View style={styles.errorBox} accessibilityLiveRegion="polite">
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {infoMessage && (
              <View style={styles.infoBox} accessibilityLiveRegion="polite">
                <Text style={styles.infoText}>{infoMessage}</Text>
              </View>
            )}

            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                submitting && styles.submitDisabled,
                pressed && !submitting && styles.pressed,
              ]}
              onPress={handleSubmit}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityLabel={
                mode === 'signup' ? 'Create account' : 'Sign in'
              }
              accessibilityState={{ busy: submitting, disabled: submitting }}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  {mode === 'signup' ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
              onPress={() => router.replace('/')}
              disabled={submitting}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
            >
              <Text style={styles.backText}>Continue browsing as guest</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginTop: 8,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#18181B',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  modeTabTextActive: {
    color: '#18181B',
    fontWeight: '700',
  },
  form: {
    gap: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#18181B',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#18181B',
    backgroundColor: '#F9FAFB',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#991B1B',
    lineHeight: 18,
  },
  infoBox: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    padding: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 6,
    backgroundColor: '#18181B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  submitDisabled: {
    opacity: 0.65,
  },
  submitText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  backButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  pressed: {
    opacity: 0.75,
  },
});
