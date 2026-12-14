import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { useWishlist } from '@/context/WishlistContext';
import { BRANDS } from '@/theme/brands';
import { Product } from '@/types/store';
import { formatPrice, getDiscountPercent } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  showBrandTag?: boolean;
  compact?: boolean;
  showStockProgress?: boolean;
}

export function ProductCard({
  product,
  showBrandTag = false,
  compact = false,
  showStockProgress = false,
}: ProductCardProps) {
  const { items, addToCart, updateQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const brand = BRANDS[product.brand];
  const liked = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);

  const defaultVariant =
    product.variants?.find((v) => v.price === product.price) ??
    product.variants?.[0];
  const cartKey = `${product.brand}:${product.id}:${defaultVariant?.id ?? 'default'}`;
  const cartEntry = items.find((it) => it.key === cartKey);
  const inCartQty = cartEntry?.quantity ?? 0;

  const handleOpenDetail = () => {
    router.push(`/product/${product.id}`);
  };

  const handleQuickAdd = () => {
    addToCart(product, defaultVariant, 1);
    showToast({
      message: `${product.name.slice(0, 26)}... səbətə əlavə edildi`,
      type: 'success',
      actionLabel: 'Səbət',
      onAction: () => router.push('/(tabs)/cart'),
    });
  };

  const handleToggleWishlist = () => {
    const nextLiked = !liked;
    toggleWishlist(product.id);
    showToast({
      message: nextLiked
        ? 'Seçilmişlər siyahısına əlavə edildi'
        : 'Seçilmişlərdən çıxarıldı',
      type: 'info',
      durationMs: 1600,
    });
  };

  const stockPercent =
    product.stockQuantity && product.stockQuantity <= 10
      ? Math.max(72, 100 - product.stockQuantity * 3)
      : 68;

  return (
    <Pressable
      onPress={handleOpenDetail}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        {
          borderColor: brand.colors.border,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
      ]}
    >
      {/* Product Photo */}
      <View style={[styles.imageWrap, compact && styles.imageWrapCompact]}>
        <Image
          source={{ uri: product.images[0] }}
          style={styles.image}
          contentFit="cover"
          transition={220}
        />

        {/* Top-left badges */}
        <View style={styles.badgeStack}>
          {discount !== null && (
            <View style={[styles.badge, { backgroundColor: '#E5484D' }]}>
              <Text style={styles.badgeText}>-{discount}%</Text>
            </View>
          )}
          {!discount && product.badges?.[0] && (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    product.badges[0] === 'Qaynar təklif'
                      ? '#E5484D'
                      : brand.colors.badgeBg,
                },
              ]}
            >
              <Text style={styles.badgeText}>{product.badges[0]}</Text>
            </View>
          )}
          {showBrandTag && (
            <View style={[styles.brandPill, { backgroundColor: brand.colors.primary }]}>
              <Text style={styles.brandPillText}>{brand.name}</Text>
            </View>
          )}
        </View>

        {/* Bottom-left shipping micro-tag */}
        {(product.freeShipping || product.fastDelivery) && (
          <View style={styles.shippingTag}>
            <Ionicons
              name={product.freeShipping ? 'cube-outline' : 'flash'}
              size={10}
              color={product.freeShipping ? '#0E3149' : '#1F7A4D'}
            />
            <Text style={styles.shippingTagText}>
              {product.freeShipping ? 'Pulsuz Kargo' : 'Sürətli'}
            </Text>
          </View>
        )}

        {/* Wishlist Heart */}
        <Pressable
          onPress={handleToggleWishlist}
          style={styles.wishBtn}
          hitSlop={8}
          accessibilityLabel="Seçilmişlərə əlavə et"
        >
          <Ionicons
            name={liked ? 'heart' : 'heart-outline'}
            size={18}
            color={liked ? '#E5484D' : '#334155'}
          />
        </Pressable>
      </View>

      {/* Details Body */}
      <View style={styles.body}>
        <View style={{ gap: 4 }}>
          <View style={styles.metaTop}>
            <Text style={styles.category} numberOfLines={1}>
              {product.categoryName}
            </Text>
            {product.variants && product.variants.length > 0 && (
              <Text style={[styles.variantChip, { color: brand.colors.primary }]}>
                {product.variants.length} ölçü
              </Text>
            )}
          </View>

          <Text style={styles.title} numberOfLines={2}>
            {product.name}
          </Text>

          {/* Rating & Sold Social Proof */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color="#F59E0B" />
            <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
            <Text style={styles.reviewText}>({product.reviewsCount})</Text>
            {product.soldCount && product.soldCount > 20 ? (
              <Text style={styles.soldText}>• {product.soldCount}+ satılıb</Text>
            ) : null}
          </View>

          {/* Flash Deal Stock Urgency Bar */}
          {showStockProgress && (
            <View style={styles.stockBarWrap}>
              <View style={styles.stockTrack}>
                <View
                  style={[
                    styles.stockFill,
                    {
                      width: `${stockPercent}%`,
                      backgroundColor: '#E5484D',
                    },
                  ]}
                />
              </View>
              <Text style={styles.stockUrgencyText}>
                {product.stockQuantity && product.stockQuantity <= 8
                  ? `Yalnız ${product.stockQuantity} ədəd qaldı`
                  : 'Çox tələb olunur'}
              </Text>
            </View>
          )}
        </View>

        {/* Price + Interactive Cart Stepper */}
        <View style={styles.priceFooter}>
          <View style={styles.priceBlock}>
            <Text style={[styles.price, { color: brand.colors.heading }]}>
              {formatPrice(product.price)}
            </Text>
            {product.originalPrice && product.originalPrice > product.price && (
              <Text style={styles.oldPrice}>
                {formatPrice(product.originalPrice)}
              </Text>
            )}
          </View>

          {inCartQty > 0 ? (
            <View
              style={[
                styles.inlineStepper,
                { borderColor: brand.colors.primary, backgroundColor: brand.colors.primarySoft },
              ]}
            >
              <Pressable
                onPress={() => updateQuantity(cartKey, inCartQty - 1)}
                style={styles.inlineStepBtn}
                hitSlop={6}
              >
                <Ionicons
                  name={inCartQty === 1 ? 'trash-outline' : 'remove'}
                  size={14}
                  color={brand.colors.primaryDark}
                />
              </Pressable>
              <Text
                style={[styles.inlineQty, { color: brand.colors.primaryDark }]}
              >
                {inCartQty}
              </Text>
              <Pressable
                onPress={() => updateQuantity(cartKey, inCartQty + 1)}
                style={[
                  styles.inlineStepPlus,
                  { backgroundColor: brand.colors.primary },
                ]}
                hitSlop={6}
              >
                <Ionicons name="add" size={14} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={handleQuickAdd}
              disabled={!product.inStock}
              style={({ pressed }) => [
                styles.addBtn,
                {
                  backgroundColor: product.inStock
                    ? brand.colors.primary
                    : '#CBD5E1',
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Ionicons name="bag-add-outline" size={15} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Səbətə at</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#0E3149',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardCompact: {
    width: 176,
    flex: undefined,
  },
  imageWrap: {
    height: 164,
    backgroundColor: '#F3F6F8',
    position: 'relative',
  },
  imageWrapCompact: {
    height: 146,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badgeStack: {
    position: 'absolute',
    top: 8,
    left: 8,
    gap: 4,
    alignItems: 'flex-start',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10.5,
    fontWeight: '900',
  },
  brandPill: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  brandPillText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  shippingTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  shippingTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#0E3149',
  },
  wishBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  body: {
    padding: 10,
    gap: 8,
    flex: 1,
    justifyContent: 'space-between',
  },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  category: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#8B96A2',
    flex: 1,
  },
  variantChip: {
    fontSize: 10,
    fontWeight: '800',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0E3149',
    lineHeight: 17.5,
    minHeight: 35,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0E3149',
  },
  reviewText: {
    fontSize: 10.5,
    color: '#64748B',
  },
  soldText: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  stockBarWrap: {
    gap: 3,
    marginTop: 2,
  },
  stockTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FEE2E2',
    overflow: 'hidden',
  },
  stockFill: {
    height: '100%',
    borderRadius: 3,
  },
  stockUrgencyText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
  },
  priceFooter: {
    gap: 8,
    marginTop: 2,
  },
  priceBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    fontSize: 16.5,
    fontWeight: '900',
  },
  oldPrice: {
    fontSize: 11.5,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 11,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  inlineStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 11,
    borderWidth: 1.2,
    padding: 3,
  },
  inlineStepBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineStepPlus: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineQty: {
    fontSize: 13.5,
    fontWeight: '900',
  },
});
