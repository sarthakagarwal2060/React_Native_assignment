import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();

  // Search preview state (A2)
  const [searchQuery, setSearchQuery] = useState('');

  // Live categories state (A9)
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      if (!supabase) {
        if (active) {
          setCategories([]);
          setError(supabaseConfigError ?? 'Supabase client is unavailable.');
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('category')
          .select('id, name, image')
          .order('id', { ascending: true });

        if (!active) {
          return;
        }

        if (fetchError) {
          setCategories([]);
          setError(fetchError.message || 'Could not load categories.');
        } else {
          const normalized: Category[] = (data ?? []).map((row) => ({
            id: String(row.id),
            name: String(row.name),
            image: String(row.image),
          }));
          setCategories(normalized);
          setError(null);
        }
      } catch (err) {
        if (!active) {
          return;
        }
        setCategories([]);
        setError(
          err instanceof Error
            ? err.message
            : 'Network error while loading categories.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCategories();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetryCategories = () => {
    setLoading(true);
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

  const handleAccountPress = () => {
    router.push('/profile');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.brandContainer}>
            <Text style={styles.brand}>CAMPUSSTORE</Text>
            <Text style={styles.deliveryTime}>Ready for your next class</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.profileIcon, pressed && styles.pressed]}
            onPress={handleAccountPress}
            accessibilityRole="button"
            accessibilityLabel="Open profile and account"
          >
            <Text style={styles.profileEmoji}>👤</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationIcon}>📍</Text>

          <View style={styles.locationDetails}>
            <Text style={styles.locationTitle}>Home ▼</Text>
            <Text style={styles.address}>North Campus, Bengaluru</Text>
          </View>
        </View>
      </View>

      {/* SEARCH SECTION */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search stationery, snacks, study gear..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            accessibilityLabel="Search products"
            onSubmitEditing={() => Keyboard.dismiss()}
          />

          {searchQuery.length > 0 && (
            <Pressable
              onPress={clearSearch}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {searchQuery.trim().length > 0 && (
          <Text style={styles.searchPreview}>Searching for: {searchQuery}</Text>
        )}
      </View>

      {/* SCROLLABLE MAIN CONTENT */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          totalItems > 0 && styles.scrollContentWithBar,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.categoryIntro}>
            Find the essentials for your classes, study sessions, and campus life.
          </Text>

          {loading ? (
            <View style={styles.stateBox} accessibilityLabel="Loading categories">
              <ActivityIndicator size="large" color="#EA580C" />
              <Text style={styles.stateText}>Loading live categories...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorTitle}>Could not load categories</Text>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
                onPress={handleRetryCategories}
                accessibilityRole="button"
                accessibilityLabel="Retry loading categories"
              >
                <Text style={styles.retryText}>Try Again</Text>
              </Pressable>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.stateBox}>
              <Text style={styles.emptyTitle}>No categories available</Text>
              <Text style={styles.stateText}>
                Add categories in Supabase to populate the CampusStore catalogue.
              </Text>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <View key={category.id} style={styles.categoryWrapper}>
                  <CategoryCard
                    category={category}
                    onPress={handleCategoryPress}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <FloatingCartBar bottomOffset={14} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandContainer: {
    flex: 1,
  },
  brand: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#18181B',
  },
  deliveryTime: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#18181B',
    marginTop: 4,
  },
  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  profileEmoji: {
    fontSize: 22,
  },
  pressed: {
    opacity: 0.75,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },
  locationIcon: {
    fontSize: 22,
    marginRight: 8,
  },
  locationDetails: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#18181B',
  },
  address: {
    fontSize: 13,
    color: '#3F3F46',
    marginTop: 2,
  },
  searchSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },
  searchIcon: {
    fontSize: 19,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#18181B',
    paddingVertical: 0,
  },
  clearButton: {
    padding: 8,
    marginLeft: 4,
  },
  clearText: {
    fontSize: 16,
    color: '#6B7280',
  },
  searchPreview: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  scrollContentWithBar: {
    paddingBottom: 96,
  },
  categorySection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#18181B',
    marginBottom: 18,
  },
  categoryIntro: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
    marginTop: -10,
    marginBottom: 18,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 20,
  },
  categoryWrapper: {
    width: '33.3333%',
    paddingHorizontal: 6,
  },
  stateBox: {
    paddingVertical: 40,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  stateText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#18181B',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#991B1B',
  },
  errorText: {
    marginTop: 6,
    fontSize: 13,
    color: '#7F1D1D',
    textAlign: 'center',
    lineHeight: 19,
  },
  retryButton: {
    marginTop: 14,
    backgroundColor: '#18181B',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
