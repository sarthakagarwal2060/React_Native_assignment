import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { CartItem } from '@/types/cart';

type CartItemRowProps = {
  item: CartItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
};

export default function CartItemRow({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}: CartItemRowProps) {
  const { product, count } = item;
  const lineTotal = product.price * count;

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        resizeMode="cover"
        accessibilityLabel={product.name}
      />
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Pressable
            onPress={onRemove}
            style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}
          >
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>

        <Text style={styles.meta}>
          {product.quantity} • ₹{product.price.toFixed(2)} each
        </Text>

        <View style={styles.bottomRow}>
          <View style={styles.stepper}>
            <Pressable
              onPress={onDecrement}
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Decrease quantity of ${product.name}`}
            >
              <Text style={styles.stepperText}>−</Text>
            </Pressable>
            <Text style={styles.countText}>{count}</Text>
            <Pressable
              onPress={onIncrement}
              style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`Increase quantity of ${product.name}`}
            >
              <Text style={styles.stepperText}>+</Text>
            </Pressable>
          </View>

          <Text style={styles.lineTotal}>₹{lineTotal.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#18181B',
  },
  removeBtn: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#DC2626',
  },
  meta: {
    marginTop: 2,
    fontSize: 12,
    color: '#6B7280',
  },
  bottomRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EA580C',
    borderRadius: 8,
  },
  stepperBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stepperText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  countText: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#18181B',
  },
  pressed: {
    opacity: 0.7,
  },
});
