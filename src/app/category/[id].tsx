import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import FloatingCartBar from '@/components/FloatingCartBar';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

type GridItem = Product | { id: string; isSpacer: true };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { totalItems } = useCart();

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchCategoryData = async () => {
      // Reset stale state whenever route id changes
      if (active) {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setCategory(null);
        setProducts([]);
      }

      if (!supabase) {
        if (active) {
          setError(supabaseConfigError ?? 'Supabase client is unavailable.');
          setLoading(false);
        }
        return;
      }

      if (!id || !/^\d+$/.test(String(id))) {
        if (active) {
          setNotFound(true);
          setLoading(false);
        }
        return;
      }

      const numericId = Number(id);

      try {
        const [categoryResult, productsResult] = await Promise.all([
          supabase
            .from('category')
            .select('id, name, image')
            .eq('id', numericId)
            .maybeSingle(),
          supabase
            .from('products')
            .select('id, category_id, name, price, quantity, image')
            .eq('category_id', numericId)
            .order('id', { ascending: true }),
        ]);

        if (!active) {
          return;
        }

        if (categoryResult.error) {
          setError(categoryResult.error.message || 'Could not load category.');
          setLoading(false);
          return;
        }

        if (productsResult.error) {
          setError(productsResult.error.message || 'Could not load products.');
          setLoading(false);
          return;
        }

        if (!categoryResult.data) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        setCategory({
          id: String(categoryResult.data.id),
          name: String(categoryResult.data.name),
          image: String(categoryResult.data.image),
        });

        setProducts(
          (productsResult.data ?? []).map((row) => ({
            id: String(row.id),
            category_id: String(row.category_id),
            name: String(row.name),
            price: Number(row.price),
            quantity: String(row.quantity),
            image: String(row.image),
          }))
        );
      } catch (err) {
        if (!active) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Network error while loading catalogue.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCategoryData();

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color="#EA580C" />
          <Text style={styles.stateText}>Loading category...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centerState}>
          <Text style={styles.stateTitle}>Something went wrong</Text>
          <Text style={styles.stateText}>{error}</Text>
          <Pressable
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
            onPress={() => setReloadKey((prev) => prev + 1)}
            accessibilityRole="button"
            accessibilityLabel="Retry loading category"
          >
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (notFound || !category) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centerState}>
          <Text style={styles.stateTitle}>Category not found</Text>
          <Text style={styles.stateText}>
            Choose one of the categories on the Home tab.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Layout-only empty cell so odd-count final card keeps equal width without adding fake data
  const gridData: GridItem[] =
    products.length > 0 && products.length % 2 === 1
      ? [...products, { id: '__spacer__', isSpacer: true }]
      : products;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen options={{ title: category.name ?? 'Category' }} />
      <FlatList
        data={gridData}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[
          styles.listContent,
          totalItems > 0 && styles.listContentWithBar,
        ]}
        renderItem={({ item }) => {
          if ('isSpacer' in item) {
            return <View style={styles.spacerCard} />;
          }
          return <ProductCard product={item} />;
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{category.name}</Text>
            <Text style={styles.count}>
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.stateTitle}>No products here yet</Text>
            <Text style={styles.stateText}>
              This category is valid, but its catalogue is currently empty.
            </Text>
          </View>
        }
      />
      <FloatingCartBar bottomOffset={16} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  listContentWithBar: {
    paddingBottom: 96,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  spacerCard: {
    flex: 1,
    maxWidth: '48%',
  },
  header: {
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#18181B',
  },
  count: {
    marginTop: 4,
    fontSize: 14,
    color: '#6B7280',
  },
  emptyState: {
    marginTop: 100,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  stateTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#18181B',
    textAlign: 'center',
  },
  stateText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#18181B',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});
