import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BrandSwitcherHeader } from '@/components/BrandSwitcherHeader';
import { CountdownBadge } from '@/components/CountdownBadge';
import { HeroBannerCarousel } from '@/components/HeroBannerCarousel';
import { ProductCard } from '@/components/ProductCard';
import { StoryHighlights } from '@/components/StoryHighlights';
import { WhatsAppSheetModal } from '@/components/WhatsAppSheetModal';
import { useBrand } from '@/context/BrandContext';
import { useCatalog } from '@/context/CatalogContext';
import { BRANDS } from '@/theme/brands';
import { Product } from '@/types/store';

function chunkPairs<T>(arr: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < arr.length; i += 2) {
    rows.push(arr.slice(i, i + 2));
  }
  return rows;
}

export default function HomeScreen() {
  const { activeBrand, brandConfig, otherBrandConfig, setActiveBrand } = useBrand();
  const {
    products,
    getProductsByBrand,
    getCategoriesByBrand,
    refreshing,
    refreshCatalog,
  } = useCatalog();
  const [waVisible, setWaVisible] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [activeBrand]);

  const brandCategories = useMemo(
    () => getCategoriesByBrand(activeBrand),
    [activeBrand, getCategoriesByBrand]
  );

  const brandProducts = useMemo(
    () => getProductsByBrand(activeBrand),
    [activeBrand, getProductsByBrand]
  );

  const flashDeals = useMemo(() => {
    const discounted = brandProducts.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    );
    return discounted.length > 0 ? discounted : brandProducts.slice(0, 4);
  }, [brandProducts]);

  const productPairs = useMemo(
    () => chunkPairs<Product>(brandProducts),
    [brandProducts]
  );

  const crossBrandPicks = useMemo(() => {
    const gl = products.filter((p) => p.brand === 'gullerim').slice(0, 3);
    const dc = products.filter((p) => p.brand === 'decoria').slice(0, 3);
    const mixed: Product[] = [];
    for (let i = 0; i < Math.max(gl.length, dc.length); i++) {
      if (gl[i]) mixed.push(gl[i]);
      if (dc[i]) mixed.push(dc[i]);
    }
    return mixed;
  }, [products]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: brandConfig.colors.background },
      ]}
    >
      <BrandSwitcherHeader onOpenWhatsApp={() => setWaVisible(true)} />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshCatalog}
            tintColor={brandConfig.colors.primary}
          />
        }
      >
        {/* Trendyol-Style Circular Story Shortcuts */}
        <StoryHighlights />

        {/* Auto-Sliding Editorial Hero Banner Carousel */}
        <HeroBannerCarousel />

        {/* Flash Deals Strip with Live Countdown */}
        <View style={styles.flashSection}>
          <View style={styles.flashHeader}>
            <View style={styles.flashTitleGroup}>
              <Ionicons name="flame" size={20} color="#E5484D" />
              <Text style={styles.sectionTitle}>Flaş Təkliflər</Text>
              <CountdownBadge accentColor="#E5484D" />
            </View>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/catalog',
                  params: { scope: activeBrand, onSale: '1' },
                })
              }
            >
              <Text style={[styles.seeAll, { color: brandConfig.colors.primary }]}>
                Hamısı
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalProducts}
          >
            {flashDeals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                compact
                showStockProgress
              />
            ))}
          </ScrollView>
        </View>

        {/* Categories Grid Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: brandConfig.colors.heading }]}>
            Kateqoriyalar
          </Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/catalog',
                params: { scope: activeBrand },
              })
            }
          >
            <Text style={[styles.seeAll, { color: brandConfig.colors.primary }]}>
              Hamısı
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {brandCategories.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/catalog',
                  params: { scope: activeBrand, categoryId: cat.id },
                })
              }
              style={({ pressed }) => [
                styles.catCard,
                {
                  backgroundColor: brandConfig.colors.surface,
                  borderColor: brandConfig.colors.border,
                  transform: [{ scale: pressed ? 0.96 : 1 }],
                },
              ]}
            >
              <View style={[styles.catIconBox, { backgroundColor: cat.accentBg }]}>
                <Ionicons
                  name={cat.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={brandConfig.colors.primary}
                />
              </View>
              <Text
                style={[styles.catName, { color: brandConfig.colors.heading }]}
                numberOfLines={2}
              >
                {cat.name}
              </Text>
              {cat.productCount ? (
                <Text style={styles.catCount}>{cat.productCount}+ məhsul</Text>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>

        {/* Cross-Brand Editorial Switcher Banner */}
        <Pressable
          onPress={() => setActiveBrand(otherBrandConfig.id)}
          style={({ pressed }) => [
            styles.crossBanner,
            {
              backgroundColor:
                otherBrandConfig.id === 'decoria' ? '#101D2C' : '#114A31',
              opacity: pressed ? 0.94 : 1,
            },
          ]}
        >
          <View style={styles.crossLeft}>
            <View
              style={[
                styles.crossTag,
                { backgroundColor: otherBrandConfig.colors.primary },
              ]}
            >
              <Text style={styles.crossTagText}>
                {otherBrandConfig.id === 'decoria'
                  ? 'DECORIA.AZ • EV DEKORU'
                  : 'GÜLLƏRİM.AZ • CANLI BİTKİLƏR'}
              </Text>
            </View>
            <Text style={styles.crossTitle}>
              {otherBrandConfig.id === 'decoria'
                ? 'Evinizə zövq qatan epoksid saat və suvenirlər'
                : 'Canlı bitkilər, dibçəklər və eyni gün buketlər'}
            </Text>
            <Text style={styles.crossSub}>
              {otherBrandConfig.catalogCountLabel} • Tək kliklə keçid et
            </Text>
          </View>
          <View
            style={[
              styles.crossArrow,
              { backgroundColor: otherBrandConfig.colors.primary },
            ]}
          >
            <Ionicons name="swap-horizontal" size={20} color="#FFFFFF" />
          </View>
        </Pressable>

        {/* Active Brand 2-Column Product Feed (Guaranteed 50/50 row pairs) */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: brandConfig.colors.heading }]}>
              Sizin Üçün Seçilmişlər
            </Text>
            <Text style={styles.sectionSub}>{brandConfig.tagline}</Text>
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/catalog',
                params: { scope: activeBrand },
              })
            }
          >
            <Text style={[styles.seeAll, { color: brandConfig.colors.primary }]}>
              Daha çox
            </Text>
          </Pressable>
        </View>

        <View style={styles.productFeed}>
          {productPairs.map((pair, idx) => (
            <View key={`row-${idx}`} style={styles.pairRow}>
              <View style={styles.pairCell}>
                <ProductCard product={pair[0]} />
              </View>
              <View style={styles.pairCell}>
                {pair[1] ? <ProductCard product={pair[1]} /> : null}
              </View>
            </View>
          ))}
        </View>

        {/* Unified Cross-Store Carousel */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: brandConfig.colors.heading }]}>
              İki Mağaza • Bir Səbət
            </Text>
            <Text style={styles.sectionSub}>
              Güllərim.az və Decoria.az-ın ən çox satılanları
            </Text>
          </View>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/(tabs)/catalog',
                params: { scope: 'all' },
              })
            }
          >
            <Text style={[styles.seeAll, { color: brandConfig.colors.primary }]}>
              Hamısı
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalProducts}
        >
          {crossBrandPicks.map((product) => (
            <ProductCard key={product.id} product={product} showBrandTag compact />
          ))}
        </ScrollView>

        {/* Trust & Assurance Strip */}
        <View style={styles.trustGrid}>
          <View style={[styles.trustCard, { borderColor: brandConfig.colors.border }]}>
            <View
              style={[
                styles.trustIcon,
                { backgroundColor: BRANDS.gullerim.colors.primarySoft },
              ]}
            >
              <Ionicons
                name="shield-checkmark"
                size={19}
                color={BRANDS.gullerim.colors.primary}
              />
            </View>
            <Text style={styles.trustTitle}>ATB Bank 3D Secure</Text>
            <Text style={styles.trustSub}>
              Kartla onlayn, qapıda nağd və köçürmə
            </Text>
          </View>

          <View style={[styles.trustCard, { borderColor: brandConfig.colors.border }]}>
            <View
              style={[
                styles.trustIcon,
                { backgroundColor: BRANDS.decoria.colors.primarySoft },
              ]}
            >
              <Ionicons
                name="rocket"
                size={19}
                color={BRANDS.decoria.colors.primary}
              />
            </View>
            <Text style={styles.trustTitle}>Bakı Ekspres</Text>
            <Text style={styles.trustSub}>
              Sürətli kuryer və diqqətli qablaşdırma
            </Text>
          </View>
        </View>
      </ScrollView>

      <WhatsAppSheetModal visible={waVisible} onClose={() => setWaVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 34,
    gap: 18,
  },
  flashSection: {
    gap: 12,
  },
  flashHeader: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flashTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 17.5,
    fontWeight: '900',
    color: '#0E3149',
  },
  sectionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '800',
  },
  categoriesRow: {
    paddingHorizontal: 16,
    gap: 10,
  },
  catCard: {
    width: 108,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 7,
  },
  catIconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 16,
  },
  catCount: {
    fontSize: 10.5,
    color: '#8B96A2',
    fontWeight: '600',
  },
  productFeed: {
    paddingHorizontal: 16,
    gap: 12,
  },
  pairRow: {
    flexDirection: 'row',
    gap: 12,
  },
  pairCell: {
    flex: 1,
  },
  crossBanner: {
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  crossLeft: {
    flex: 1,
    gap: 5,
  },
  crossTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  crossTagText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  crossTitle: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '800',
    lineHeight: 20,
  },
  crossSub: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11.5,
  },
  crossArrow: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalProducts: {
    paddingHorizontal: 16,
    gap: 12,
  },
  trustGrid: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 12,
  },
  trustCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 6,
  },
  trustIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0E3149',
  },
  trustSub: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15.5,
  },
});
