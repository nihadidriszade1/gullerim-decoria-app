import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductCard } from '@/components/ProductCard';
import { useBrand } from '@/context/BrandContext';
import { BrandCartSummary, useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { useToast } from '@/context/ToastContext';
import { BRANDS } from '@/theme/brands';
import { BrandId } from '@/types/store';
import { formatPrice } from '@/utils/format';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const { brandConfig, setActiveBrand } = useBrand();
  const { products } = useCatalog();
  const { showToast } = useToast();
  const {
    items,
    totalCount,
    promoCode,
    promoMessage,
    applyPromoCode,
    clearPromoCode,
    updateQuantity,
    removeItem,
    getBrandSummary,
  } = useCart();

  const [promoInput, setPromoInput] = useState(promoCode);

  const gullerimSummary = getBrandSummary('gullerim');
  const decoriaSummary = getBrandSummary('decoria');
  const activeSummaries: BrandCartSummary[] = [gullerimSummary, decoriaSummary].filter(
    (s) => s.items.length > 0
  );

  // Complementary recommendations not already in cart
  const recommendations = useMemo(() => {
    const inCartProductIds = new Set(items.map((it) => it.product.id));
    return products.filter((p) => !inCartProductIds.has(p.id)).slice(0, 6);
  }, [items, products]);

  const handleCheckout = (brand: BrandId) => {
    router.push({ pathname: '/checkout', params: { brand } });
  };

  const handleQuickPromo = (code: string) => {
    setPromoInput(code);
    const ok = applyPromoCode(code);
    if (ok) {
      showToast({ message: `${code} promokodu tətbiq olundu!`, type: 'success' });
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: brandConfig.colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 10) + 8,
            borderBottomColor: brandConfig.colors.border,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Səbətim</Text>
          {totalCount > 0 && (
            <View
              style={[
                styles.countPill,
                { backgroundColor: brandConfig.colors.primarySoft },
              ]}
            >
              <Text
                style={[
                  styles.countPillText,
                  { color: brandConfig.colors.primaryDark },
                ]}
              >
                {totalCount} məhsul
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.headerSub}>
          Güllərim.az və Decoria.az məhsulları tək səbətdə idarə olunur
        </Text>
      </View>

      {items.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyScroll}>
          <View style={styles.emptyBox}>
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: brandConfig.colors.primarySoft },
              ]}
            >
              <Ionicons
                name="bag-handle-outline"
                size={44}
                color={brandConfig.colors.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>Səbətiniz hazırda boşdur</Text>
            <Text style={styles.emptySub}>
              Güllərim.az bitkilərini və Decoria.az dekorlarını seçərək alış-verişə başlayın
            </Text>

            <View style={styles.emptyActions}>
              <Pressable
                onPress={() => {
                  setActiveBrand('gullerim');
                  router.push({
                    pathname: '/(tabs)/catalog',
                    params: { scope: 'gullerim' },
                  });
                }}
                style={[
                  styles.emptyBtn,
                  { backgroundColor: BRANDS.gullerim.colors.primary },
                ]}
              >
                <Ionicons name="leaf" size={16} color="#FFFFFF" />
                <Text style={styles.emptyBtnText}>Güllərim.az</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setActiveBrand('decoria');
                  router.push({
                    pathname: '/(tabs)/catalog',
                    params: { scope: 'decoria' },
                  });
                }}
                style={[
                  styles.emptyBtn,
                  { backgroundColor: BRANDS.decoria.colors.primary },
                ]}
              >
                <Ionicons name="sparkles" size={16} color="#FFFFFF" />
                <Text style={styles.emptyBtnText}>Decoria.az</Text>
              </Pressable>
            </View>
          </View>

          {/* Suggested products even on empty cart (Trendyol UX!) */}
          <View style={styles.recoWrap}>
            <Text style={styles.recoTitle}>Populyar təkliflər</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recoRow}
            >
              {recommendations.map((p) => (
                <ProductCard key={p.id} product={p} showBrandTag compact />
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Promo Code Card with 1-Tap Clickable Coupons */}
          <View style={styles.promoCard}>
            <View style={styles.promoHeader}>
              <Ionicons name="pricetag" size={16} color={brandConfig.colors.primary} />
              <Text style={styles.promoTitle}>Endirim Kuponu</Text>
            </View>

            <View style={styles.quickCouponsRow}>
              <Pressable
                onPress={() => handleQuickPromo('DECORIA15')}
                style={[
                  styles.couponChip,
                  promoCode === 'DECORIA15' && styles.couponChipActive,
                ]}
              >
                <Text style={styles.couponCode}>DECORIA15</Text>
                <Text style={styles.couponDesc}>Decoria -15%</Text>
              </Pressable>

              <Pressable
                onPress={() => handleQuickPromo('GULLERIM10')}
                style={[
                  styles.couponChip,
                  promoCode === 'GULLERIM10' && styles.couponChipActive,
                ]}
              >
                <Text style={styles.couponCode}>GULLERIM10</Text>
                <Text style={styles.couponDesc}>Güllərim -10%</Text>
              </Pressable>
            </View>

            <View style={styles.promoRow}>
              <TextInput
                value={promoInput}
                onChangeText={setPromoInput}
                placeholder="Kupon kodunu yazın"
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                style={styles.promoInput}
              />
              {promoCode ? (
                <Pressable
                  onPress={() => {
                    clearPromoCode();
                    setPromoInput('');
                  }}
                  style={styles.promoClearBtn}
                >
                  <Text style={styles.promoClearText}>Sil</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => applyPromoCode(promoInput)}
                  style={[
                    styles.promoApplyBtn,
                    { backgroundColor: brandConfig.colors.heading },
                  ]}
                >
                  <Text style={styles.promoApplyText}>Tətbiq et</Text>
                </Pressable>
              )}
            </View>
            {promoMessage && (
              <Text
                style={[
                  styles.promoFeedback,
                  { color: promoCode ? '#1F7A4D' : '#D92D20' },
                ]}
              >
                {promoMessage}
              </Text>
            )}
          </View>

          {/* Store-Grouped Cart Sections */}
          {activeSummaries.map((summary) => {
            const brand = BRANDS[summary.brand];
            const freeOver = brand.shipping.freeOver;
            const remainingForFree = freeOver
              ? Math.max(0, freeOver - summary.subtotal)
              : 0;
            const freeProgress = freeOver
              ? Math.min(100, Math.round((summary.subtotal / freeOver) * 100))
              : 100;

            return (
              <View
                key={summary.brand}
                style={[styles.storeSection, { borderColor: brand.colors.border }]}
              >
                {/* Store Header */}
                <View
                  style={[
                    styles.storeBanner,
                    { backgroundColor: brand.colors.primarySoft },
                  ]}
                >
                  <View style={styles.storeBannerLeft}>
                    <View
                      style={[
                        styles.storeIconDot,
                        { backgroundColor: brand.colors.primary },
                      ]}
                    >
                      <Ionicons
                        name={summary.brand === 'gullerim' ? 'leaf' : 'sparkles'}
                        size={14}
                        color="#FFFFFF"
                      />
                    </View>
                    <View>
                      <Text style={styles.storeName}>{brand.displayName}</Text>
                      <Text style={styles.storeMeta}>
                        {summary.itemCount} məhsul • {brand.shipping.estimatedDays}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[styles.storeTotalChip, { color: brand.colors.primaryDark }]}
                  >
                    {formatPrice(summary.total)}
                  </Text>
                </View>

                {/* Free Shipping Progress Strip (Trendyol Signature!) */}
                <View style={styles.shippingProgressWrap}>
                  <View style={styles.shippingProgressTop}>
                    <Ionicons
                      name={
                        remainingForFree === 0
                          ? 'checkmark-circle'
                          : 'car-outline'
                      }
                      size={15}
                      color={
                        remainingForFree === 0
                          ? '#16A34A'
                          : brand.colors.primaryDark
                      }
                    />
                    <Text style={styles.shippingProgressText}>
                      {remainingForFree === 0
                        ? 'Pulsuz çatdırılma aktivdir!'
                        : `Pulsuz çatdırılma üçün ${formatPrice(remainingForFree)} əlavə edin`}
                    </Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${freeProgress}%`,
                          backgroundColor:
                            remainingForFree === 0
                              ? '#16A34A'
                              : brand.colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>

                {/* Items */}
                <View style={styles.itemsList}>
                  {summary.items.map((item) => {
                    const unitPrice = item.variant
                      ? item.variant.price
                      : item.product.price;
                    return (
                      <View key={item.key} style={styles.cartItem}>
                        <Pressable
                          onPress={() => router.push(`/product/${item.product.id}`)}
                        >
                          <Image
                            source={{ uri: item.product.images[0] }}
                            style={styles.itemImg}
                            contentFit="cover"
                          />
                        </Pressable>

                        <View style={styles.itemBody}>
                          <View style={styles.itemTop}>
                            <Text style={styles.itemName} numberOfLines={2}>
                              {item.product.name}
                            </Text>
                            <Pressable
                              onPress={() => removeItem(item.key)}
                              hitSlop={8}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={17}
                                color="#94A3B8"
                              />
                            </Pressable>
                          </View>

                          {item.variant && (
                            <Text style={styles.itemVariant}>
                              {item.variant.attributeName}: {item.variant.label}
                            </Text>
                          )}

                          <View style={styles.itemBottom}>
                            <Text style={styles.itemPrice}>
                              {formatPrice(unitPrice * item.quantity)}
                            </Text>

                            <View style={styles.qtyControl}>
                              <Pressable
                                onPress={() =>
                                  updateQuantity(item.key, item.quantity - 1)
                                }
                                style={styles.qtyBtn}
                              >
                                <Ionicons name="remove" size={15} color="#0E3149" />
                              </Pressable>
                              <Text style={styles.qtyNum}>{item.quantity}</Text>
                              <Pressable
                                onPress={() =>
                                  updateQuantity(item.key, item.quantity + 1)
                                }
                                style={styles.qtyBtn}
                              >
                                <Ionicons name="add" size={15} color="#0E3149" />
                              </Pressable>
                            </View>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>

                {/* Store Totals & CTA */}
                <View style={styles.summaryBox}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Məhsullar</Text>
                    <Text style={styles.summaryVal}>
                      {formatPrice(summary.subtotal)}
                    </Text>
                  </View>

                  {summary.discount > 0 && (
                    <View style={styles.summaryRow}>
                      <Text style={[styles.summaryLabel, { color: '#1F7A4D' }]}>
                        Kupon endirimi ({promoCode})
                      </Text>
                      <Text style={[styles.summaryVal, { color: '#1F7A4D' }]}>
                        -{formatPrice(summary.discount)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Çatdırılma</Text>
                    <Text
                      style={[
                        styles.summaryVal,
                        summary.shippingFee === 0 && { color: '#1F7A4D' },
                      ]}
                    >
                      {summary.shippingFee === 0
                        ? 'Pulsuz'
                        : formatPrice(summary.shippingFee)}
                    </Text>
                  </View>

                  <View style={[styles.summaryRow, styles.summaryTotalRow]}>
                    <Text style={styles.totalLabel}>Yekun məbləğ</Text>
                    <Text style={styles.totalVal}>
                      {formatPrice(summary.total)}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => handleCheckout(summary.brand)}
                    style={[
                      styles.checkoutBtn,
                      { backgroundColor: brand.colors.primary },
                    ]}
                  >
                    <Text style={styles.checkoutBtnText}>
                      {brand.name} sifarişini rəsmiləşdir
                    </Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            );
          })}

          {/* Cross-Sell Carousel inside Cart */}
          {recommendations.length > 0 && (
            <View style={{ gap: 10, marginTop: 4 }}>
              <Text style={styles.recoTitle}>Bunları da bəyənə bilərsiniz</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
              >
                {recommendations.map((p) => (
                  <ProductCard key={p.id} product={p} showBrandTag compact />
                ))}
              </ScrollView>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingBottom: 13,
    borderBottomWidth: 1,
    gap: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: { fontSize: 22, fontWeight: '900', color: '#0E3149' },
  countPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  countPillText: { fontSize: 12, fontWeight: '800' },
  headerSub: { fontSize: 12.5, color: '#64748B' },
  emptyScroll: { paddingBottom: 36, gap: 24 },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 52,
    paddingHorizontal: 28,
    gap: 12,
  },
  emptyIconCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 18.5, fontWeight: '900', color: '#0E3149' },
  emptySub: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 13,
  },
  emptyBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  recoWrap: { gap: 12, paddingTop: 6 },
  recoTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#0E3149',
    paddingHorizontal: 16,
  },
  recoRow: { paddingHorizontal: 16, gap: 12 },
  scrollContent: { padding: 16, paddingBottom: 38, gap: 16 },
  promoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5ECE8',
    gap: 10,
  },
  promoHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  promoTitle: { fontSize: 14.5, fontWeight: '800', color: '#0E3149' },
  quickCouponsRow: { flexDirection: 'row', gap: 8 },
  couponChip: {
    flex: 1,
    padding: 9,
    borderRadius: 11,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  couponChipActive: {
    borderColor: '#16A34A',
    backgroundColor: '#EAF8F1',
  },
  couponCode: { fontSize: 12, fontWeight: '900', color: '#0E3149' },
  couponDesc: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  promoRow: { flexDirection: 'row', gap: 8 },
  promoInput: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    borderRadius: 11,
    paddingHorizontal: 12,
    height: 42,
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0E3149',
  },
  promoApplyBtn: {
    paddingHorizontal: 16,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoApplyText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  promoClearBtn: {
    paddingHorizontal: 16,
    borderRadius: 11,
    backgroundColor: '#FEECEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoClearText: { color: '#D92D20', fontSize: 13, fontWeight: '800' },
  promoFeedback: { fontSize: 12, fontWeight: '700' },
  storeSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  storeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  storeBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  storeIconDot: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeName: { fontSize: 15, fontWeight: '900', color: '#0E3149' },
  storeMeta: { fontSize: 12, color: '#64748B' },
  storeTotalChip: { fontSize: 16.5, fontWeight: '900' },
  shippingProgressWrap: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FAFCFB',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 6,
  },
  shippingProgressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shippingProgressText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3 },
  itemsList: { paddingHorizontal: 14 },
  cartItem: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemImg: {
    width: 76,
    height: 76,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
  },
  itemBody: { flex: 1, justifyContent: 'space-between', gap: 4 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  itemName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: '#0E3149',
    lineHeight: 18,
  },
  itemVariant: { fontSize: 11.5, color: '#64748B', fontWeight: '600' },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  itemPrice: { fontSize: 15.5, fontWeight: '900', color: '#0E3149' },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
    gap: 10,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyNum: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0E3149',
    minWidth: 18,
    textAlign: 'center',
  },
  summaryBox: { padding: 14, gap: 8, backgroundColor: '#FAFCFB' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  summaryVal: { fontSize: 13, color: '#0E3149', fontWeight: '700' },
  summaryTotalRow: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  totalLabel: { fontSize: 15, fontWeight: '800', color: '#0E3149' },
  totalVal: { fontSize: 17.5, fontWeight: '900', color: '#0E3149' },
  checkoutBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 13,
  },
  checkoutBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '900' },
});
