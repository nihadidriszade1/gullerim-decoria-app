import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductCard } from '@/components/ProductCard';
import { useBrand } from '@/context/BrandContext';
import { useCatalog } from '@/context/CatalogContext';
import { useWishlist } from '@/context/WishlistContext';
import { BRANDS } from '@/theme/brands';
import { BrandScope, Product } from '@/types/store';

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const { brandConfig } = useBrand();
  const { products } = useCatalog();
  const { wishlistIds } = useWishlist();
  const [scope, setScope] = useState<BrandScope>('all');

  const likedProducts = useMemo(() => {
    const idSet = new Set(wishlistIds);
    return products.filter(
      (p) => idSet.has(p.id) && (scope === 'all' || p.brand === scope)
    );
  }, [products, wishlistIds, scope]);

  const pairedRows = useMemo(() => {
    const rows: [Product, Product | null][] = [];
    for (let i = 0; i < likedProducts.length; i += 2) {
      rows.push([likedProducts[i], likedProducts[i + 1] ?? null]);
    }
    return rows;
  }, [likedProducts]);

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
        <Text style={styles.title}>Seçilmişlər</Text>
        <Text style={styles.sub}>
          Bəyəndiyiniz məhsullar ({wishlistIds.length})
        </Text>

        <View style={styles.scopeRow}>
          {(
            [
              { id: 'all', label: 'Hamısı' },
              { id: 'gullerim', label: 'Güllərim.az' },
              { id: 'decoria', label: 'Decoria.az' },
            ] as const
          ).map((item) => {
            const active = scope === item.id;
            const color =
              item.id === 'all' ? '#0E3149' : BRANDS[item.id].colors.primary;
            return (
              <Pressable
                key={item.id}
                onPress={() => setScope(item.id)}
                style={[
                  styles.chip,
                  active && { backgroundColor: color, borderColor: color },
                ]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FlatList
        data={pairedRows}
        keyExtractor={(pair) => pair[0].id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: pair }) => (
          <View style={styles.pairRow}>
            <View style={styles.gridItem}>
              <ProductCard product={pair[0]} showBrandTag={scope === 'all'} />
            </View>
            <View style={styles.gridItem}>
              {pair[1] ? (
                <ProductCard product={pair[1]} showBrandTag={scope === 'all'} />
              ) : null}
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyCircle}>
              <Ionicons name="heart-outline" size={40} color="#E5484D" />
            </View>
            <Text style={styles.emptyTitle}>Seçilmiş məhsul yoxdur</Text>
            <Text style={styles.emptySub}>
              Bəyəndiyiniz bitki və dekorların ürək işarəsinə toxunub burada saxlayın
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/catalog')}
              style={[
                styles.exploreBtn,
                { backgroundColor: brandConfig.colors.primary },
              ]}
            >
              <Text style={styles.exploreBtnText}>Kataloqu kəşf et</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 8,
  },
  title: { fontSize: 22, fontWeight: '900', color: '#0E3149' },
  sub: { fontSize: 12.5, color: '#64748B' },
  scopeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  chipText: { fontSize: 12.5, fontWeight: '800', color: '#475569' },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 32, gap: 12, flexGrow: 1 },
  pairRow: { flexDirection: 'row', gap: 12 },
  gridItem: { flex: 1 },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FEECEC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 17.5, fontWeight: '900', color: '#0E3149' },
  emptySub: {
    fontSize: 13.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  exploreBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  exploreBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
