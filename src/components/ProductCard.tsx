import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        resizeMode="cover"
        accessibilityLabel={product.name}
      />
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>

          {count === 0 ? (
            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
              onPress={() => addToCart(product)}
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name} to cart`}
            >
              <Text style={styles.addText}>ADD</Text>
            </Pressable>
          ) : (
            <View style={styles.stepper} accessibilityLabel={`${product.name} quantity ${count}`}>
              <Pressable
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
                onPress={() => decrementQuantity(product.id)}
                accessibilityRole="button"
                accessibilityLabel={`Decrease quantity of ${product.name}`}
              >
                <Text style={styles.stepperText}>−</Text>
              </Pressable>
              <Text style={styles.countText}>{count}</Text>
              <Pressable
                style={({ pressed }) => [styles.stepperBtn, pressed && styles.pressed]}
                onPress={() => addToCart(product)}
                accessibilityRole="button"
                accessibilityLabel={`Increase quantity of ${product.name}`}
              >
                <Text style={styles.stepperText}>+</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: '48%',
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#F3F4F6',
  },
  details: {
    padding: 12,
  },
  name: {
    minHeight: 38,
    fontSize: 14,
    fontWeight: '700',
    color: '#18181B',
  },
  quantity: {
    marginTop: 4,
    fontSize: 12,
    color: '#6B7280',
  },
  footer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: '#18181B',
  },
  addButton: {
    minWidth: 58,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#F97316',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  addText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#C2410C',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EA580C',
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepperBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  countText: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
