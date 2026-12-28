import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useCart } from '@/context/CartContext';

type FloatingCartBarProps = {
  bottomOffset?: number;
};

export default function FloatingCartBar({ bottomOffset = 12 }: FloatingCartBarProps) {
  const { totalItems, totalAmount } = useCart();
  const router = useRouter();

  if (totalItems === 0) {
    return null;
  }

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart with ${totalItems} ${totalItems === 1 ? 'item' : 'items'}, total ₹${totalAmount.toFixed(2)}`}
      >
        <View style={styles.summary}>
          <Text style={styles.itemCount}>
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.separator}>•</Text>
          <Text style={styles.amount}>₹{totalAmount.toFixed(2)}</Text>
        </View>
        <Text style={styles.action}>View Cart →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 20,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#18181B',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
  pressed: {
    opacity: 0.9,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemCount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F4F4F5',
  },
  separator: {
    fontSize: 14,
    color: '#A1A1AA',
  },
  amount: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FACC15',
  },
  action: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
