import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { BRANDS } from '@/theme/brands';
import { BrandId, CartItem, Product, ProductVariant } from '@/types/store';

const STORAGE_KEY = '@gd_cart_items_v1';
const MAX_QTY_PER_ITEM = 15; // Matches Botble ecommerce max quantity limit on both sites

export interface BrandCartSummary {
  brand: BrandId;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  promoCode: string;
  promoMessage: string | null;
  applyPromoCode: (code: string) => boolean;
  clearPromoCode: () => void;
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearBrandCart: (brand: BrandId) => void;
  clearAll: () => void;
  getBrandSummary: (brand: BrandId) => BrandCartSummary;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as CartItem[];
          if (Array.isArray(parsed)) setItems(parsed);
        }
      })
      .catch(() => {});
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const addToCart = useCallback(
    (product: Product, variant?: ProductVariant, quantity = 1) => {
      const key = `${product.brand}:${product.id}:${variant?.id ?? 'default'}`;
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
      setItems((prev) => {
        const existing = prev.find((it) => it.key === key);
        let next: CartItem[];
        if (existing) {
          next = prev.map((it) =>
            it.key === key
              ? { ...it, quantity: Math.min(MAX_QTY_PER_ITEM, it.quantity + quantity) }
              : it
          );
        } else {
          next = [
            ...prev,
            { key, product, variant, quantity: Math.min(MAX_QTY_PER_ITEM, Math.max(1, quantity)) },
          ];
        }
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const updateQuantity = useCallback(
    (key: string, quantity: number) => {
      setItems((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((it) => it.key !== key)
            : prev.map((it) =>
                it.key === key
                  ? { ...it, quantity: Math.min(MAX_QTY_PER_ITEM, quantity) }
                  : it
              );
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => {
      const next = prev.filter((it) => it.key !== key);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearBrandCart = useCallback((brand: BrandId) => {
    setItems((prev) => {
      const next = prev.filter((it) => it.product.brand !== brand);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    persist([]);
    setPromoCode('');
    setPromoMessage(null);
  }, [persist]);

  const applyPromoCode = useCallback((rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoCode('');
      setPromoMessage(null);
      return false;
    }
    if (normalized === 'DECORIA15') {
      setPromoCode(normalized);
      setPromoMessage('Decoria.az məhsullarına 15% açılış endirimi tətbiq olundu!');
      return true;
    }
    if (normalized === 'GULLERIM10') {
      setPromoCode(normalized);
      setPromoMessage('Güllərim.az məhsullarına 10% endirim tətbiq olundu!');
      return true;
    }
    setPromoMessage('Promokod tapılmadı. Nümunə: DECORIA15 və ya GULLERIM10');
    return false;
  }, []);

  const clearPromoCode = useCallback(() => {
    setPromoCode('');
    setPromoMessage(null);
  }, []);

  const getBrandSummary = useCallback(
    (brand: BrandId): BrandCartSummary => {
      const brandItems = items.filter((it) => it.product.brand === brand);
      const itemCount = brandItems.reduce((sum, it) => sum + it.quantity, 0);
      const subtotal = brandItems.reduce(
        (sum, it) => sum + (it.variant ? it.variant.price : it.product.price) * it.quantity,
        0
      );

      let discount = 0;
      if (promoCode === 'DECORIA15' && brand === 'decoria') {
        discount = Math.round(subtotal * 0.15 * 100) / 100;
      } else if (promoCode === 'GULLERIM10' && brand === 'gullerim') {
        discount = Math.round(subtotal * 0.1 * 100) / 100;
      }

      const shippingCfg = BRANDS[brand].shipping;
      const shippingFee =
        subtotal === 0
          ? 0
          : shippingCfg.freeOver && subtotal >= shippingCfg.freeOver
            ? 0
            : shippingCfg.baseFee;

      const total = Math.max(0, subtotal - discount + shippingFee);

      return {
        brand,
        items: brandItems,
        itemCount,
        subtotal,
        shippingFee,
        discount,
        total,
      };
    },
    [items, promoCode]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        promoCode,
        promoMessage,
        applyPromoCode,
        clearPromoCode,
        addToCart,
        updateQuantity,
        removeItem,
        clearBrandCart,
        clearAll,
        getBrandSummary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
