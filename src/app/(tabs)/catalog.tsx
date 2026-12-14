import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandSwitch } from '@/components/BrandSwitch';
import { ProductCard } from '@/components/ProductCard';
import { useBrand } from '@/context/BrandContext';
import { useCatalog } from '@/context/CatalogContext';
import { TRENDING_SEARCHES } from '@/data/fallbackCatalog';
import { BRANDS } from '@/theme/brands';
import { BrandScope, Product } from '@/types/store';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'discount';

const SORT_LABELS: Record<SortOption, string> = {
  popular: 'Populyar',
  price_asc: 'Ucuz → Baha',
  price_desc: 'Baha → Ucuz',
  discount: 'Endirimlilər',
};

const PRICE_PRESETS: { label: string; min: number; max: number }[] = [
  { label: 'Hamısı', min: 0, max: 100000 },
  { label: '0 – 50 ₼', min: 0, max: 50 },
  { label: '50 – 150 ₼', min: 50, max: 150 },
  { label: '150+ ₼', min: 150, max: 100000 },
];

export default function CatalogScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    scope?: string;
    categoryId?: string;
    onSale?: string;
  }>();
  const { activeBrand, brandConfig } = useBrand();
  const { products, categories, refreshing, refreshCatalog } = useCatalog();

  const paramScope: BrandScope | null =
    params.scope === 'all' ||
    params.scope === 'gullerim' ||
    params.scope === 'decoria'
      ? params.scope
      : null;

  const [scope, setScope] = useState<BrandScope>(paramScope ?? 'all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    params.categoryId ?? null
  );
  const [onlyOnSale, setOnlyOnSale] = useState(params.onSale === '1');
  const [prevParamKey, setPrevParamKey] = useState(
    `${paramScope ?? ''}:${params.categoryId ?? ''}:${params.onSale ?? ''}`
  );
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [pricePresetIdx, setPricePresetIdx] = useState(0);
  const [filterVisible, setFilterVisible] = useState(false);

  const currentParamKey = `${paramScope ?? ''}:${params.categoryId ?? ''}:${params.onSale ?? ''}`;
  if (currentParamKey !== prevParamKey) {
    setPrevParamKey(currentParamKey);
    if (paramScope) setScope(paramScope);
    if (params.categoryId) setSelectedCategoryId(params.categoryId);
    if (params.onSale === '1') setOnlyOnSale(true);
  }

  const accentColor =
    scope === 'all' ? brandConfig.colors.primary : BRANDS[scope].colors.primary;

  const visibleCategories = useMemo(() => {
    if (scope === 'all') return categories;
    return categories.filter((c) => c.brand === scope);
  }, [categories, scope]);

  const selectedCategoryName = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId)?.name ?? null,
    [categories, selectedCategoryId]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const preset = PRICE_PRESETS[pricePresetIdx];

    let list = products.filter((p) => {
      if (scope !== 'all' && p.brand !== scope) return false;
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) return false;
      if (onlyInStock && !p.inStock) return false;
      if (onlyOnSale && !(p.originalPrice && p.originalPrice > p.price)) return false;
      if (p.price < preset.min || p.price > preset.max) return false;
      if (q) {
        const hay =
          `${p.name} ${p.categoryName} ${p.sku} ${p.shortDescription}`.toLowerCase();
        const tokens = q.split(/\s+/).filter(Boolean);
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      list = [...list].sort((a, b) => {
        const da = a.originalPrice ? a.originalPrice - a.price : 0;
        const db = b.originalPrice ? b.originalPrice - b.price : 0;
        return db - da;
      });
    } else {
      list = [...list].sort(
        (a, b) => (b.soldCount ?? 0) - (a.soldCount ?? 0) || b.rating - a.rating
      );
    }

    return list;
  }, [
    products,
    scope,
    selectedCategoryId,
    onlyInStock,
    onlyOnSale,
    pricePresetIdx,
    query,
    sortBy,
  ]);

  // Pair rows so odd item counts stay left-aligned at 50% width
  const pairedRows = useMemo(() => {
    const rows: [Product, Product | null][] = [];
    for (let i = 0; i < filteredProducts.length; i += 2) {
      rows.push([filteredProducts[i], filteredProducts[i + 1] ?? null]);
    }
    return rows;
  }, [filteredProducts]);

  const activeFiltersCount =
    (onlyOnSale ? 1 : 0) + (pricePresetIdx > 0 ? 1 : 0) + (selectedCategoryId ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategoryId(null);
    setOnlyOnSale(false);
    setOnlyInStock(true);
    setPricePresetIdx(0);
    setQuery('');
  };

  return (
    <View style={[styles.container, { backgroundColor: brandConfig.colors.background }]}>
      {/* Sticky Search & Filter Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 10) + 6,
            borderBottomColor: brandConfig.colors.border,
          },
        ]}
      >
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={accentColor} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Məhsul, kateqoriya və ya SKU axtar..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color="#94A3B8" />
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={() => setFilterVisible(true)}
            style={[
              styles.filterBtn,
              {
                backgroundColor:
                  activeFiltersCount > 0 ? accentColor : '#F1F5F9',
              },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={activeFiltersCount > 0 ? '#FFFFFF' : '#0E3149'}
            />
            {activeFiltersCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Quick Trending Search Chips */}
        {query.length === 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendSearchRow}
          >
            <View style={styles.trendLabelPill}>
              <Ionicons name="trending-up" size={12} color="#64748B" />
              <Text style={styles.trendLabelText}>Populyar:</Text>
            </View>
            {TRENDING_SEARCHES.map((term) => (
              <Pressable
                key={term}
                onPress={() => setQuery(term)}
                style={styles.trendChip}
              >
                <Text style={styles.trendChipText}>{term}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Store Scope Switcher */}
        <View style={styles.scopeRow}>
          {(
            [
              { id: 'all', label: 'Hər İki Mağaza' },
              { id: 'gullerim', label: 'Güllərim.az' },
              { id: 'decoria', label: 'Decoria.az' },
            ] as const
          ).map((item) => {
            const active = scope === item.id;
            const pillColor =
              item.id === 'all'
                ? BRANDS[activeBrand].colors.heading
                : BRANDS[item.id].colors.primary;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  setScope(item.id);
                  setSelectedCategoryId(null);
                }}
                style={[
                  styles.scopeChip,
                  active && { backgroundColor: pillColor, borderColor: pillColor },
                ]}
              >
                <Text
                  style={[styles.scopeChipText, active && styles.scopeChipTextActive]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catChipsRow}
        >
          <Pressable
            onPress={() => setSelectedCategoryId(null)}
            style={[
              styles.catChip,
              !selectedCategoryId && {
                backgroundColor: accentColor,
                borderColor: accentColor,
              },
            ]}
          >
            <Text
              style={[
                styles.catChipText,
                !selectedCategoryId && styles.catChipTextActive,
              ]}
            >
              Hamısı
            </Text>
          </Pressable>
          {visibleCategories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            const catColor = BRANDS[cat.brand].colors.primary;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategoryId(active ? null : cat.id)}
                style={[
                  styles.catChip,
                  active && { backgroundColor: catColor, borderColor: catColor },
                ]}
              >
                <Ionicons
                  name={cat.icon as keyof typeof Ionicons.glyphMap}
                  size={13}
                  color={active ? '#FFFFFF' : catColor}
                />
                <Text
                  style={[styles.catChipText, active && styles.catChipTextActive]}
                >
                  {cat.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Active Removable Filter Pills */}
        {activeFiltersCount > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeFiltersRow}
          >
            {onlyOnSale && (
              <Pressable
                onPress={() => setOnlyOnSale(false)}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterText}>Endirimdə</Text>
                <Ionicons name="close" size={13} color="#DC2626" />
              </Pressable>
            )}
            {pricePresetIdx > 0 && (
              <Pressable
                onPress={() => setPricePresetIdx(0)}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterText}>
                  {PRICE_PRESETS[pricePresetIdx].label}
                </Text>
                <Ionicons name="close" size={13} color="#DC2626" />
              </Pressable>
            )}
            {selectedCategoryName && (
              <Pressable
                onPress={() => setSelectedCategoryId(null)}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterText}>{selectedCategoryName}</Text>
                <Ionicons name="close" size={13} color="#DC2626" />
              </Pressable>
            )}
          </ScrollView>
        )}

        {/* Result Count & Sort Strip */}
        <View style={styles.metaRow}>
          <Text style={styles.resultCount} numberOfLines={1}>
            {filteredProducts.length} məhsul
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sortRow}
          >
            {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => {
              const active = sortBy === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSortBy(key)}
                  style={[
                    styles.sortChip,
                    active && { backgroundColor: `${accentColor}1A` },
                  ]}
                >
                  <Text
                    style={[
                      styles.sortChipText,
                      active && { color: accentColor, fontWeight: '800' },
                    ]}
                  >
                    {SORT_LABELS[key]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      {/* Product Pair Rows */}
      <FlatList
        data={pairedRows}
        keyExtractor={(pair) => pair[0].id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshCatalog}
            tintColor={accentColor}
          />
        }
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
              <Ionicons name="search-outline" size={38} color="#94A3B8" />
            </View>
            <Text style={styles.emptyTitle}>Uyğun məhsul tapılmadı</Text>
            <Text style={styles.emptySub}>
              Axtarış sözünü və ya filtrləri dəyişib yenidən yoxlayın
            </Text>
            <Pressable
              onPress={resetFilters}
              style={[styles.resetBtn, { backgroundColor: accentColor }]}
            >
              <Text style={styles.resetBtnText}>Filtrləri sıfırla</Text>
            </Pressable>
          </View>
        }
      />

      {/* Filter Bottom Sheet Modal */}
      <Modal
        visible={filterVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setFilterVisible(false)}
        >
          <Pressable
            style={styles.modalSheet}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtrlər</Text>
              <Pressable onPress={resetFilters}>
                <Text style={[styles.clearText, { color: accentColor }]}>
                  Təmizlə
                </Text>
              </Pressable>
            </View>

            <Text style={styles.filterGroupLabel}>Qiymət aralığı</Text>
            <View style={styles.priceGrid}>
              {PRICE_PRESETS.map((preset, idx) => {
                const active = pricePresetIdx === idx;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => setPricePresetIdx(idx)}
                    style={[
                      styles.priceChip,
                      active && {
                        backgroundColor: accentColor,
                        borderColor: accentColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priceChipText,
                        active && { color: '#FFFFFF' },
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.switchLabel}>Yalnız endirimdə olanlar</Text>
                <Text style={styles.switchSub}>Flaş təklif və kampaniya məhsulları</Text>
              </View>
              <BrandSwitch
                value={onlyOnSale}
                onValueChange={setOnlyOnSale}
                activeColor={accentColor}
              />
            </View>

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.switchLabel}>Yalnız stokda mövcud olanlar</Text>
                <Text style={styles.switchSub}>Dərhal sifarişə hazır məhsullar</Text>
              </View>
              <BrandSwitch
                value={onlyInStock}
                onValueChange={setOnlyInStock}
                activeColor={accentColor}
              />
            </View>

            <Pressable
              onPress={() => setFilterVisible(false)}
              style={[styles.applyBtn, { backgroundColor: accentColor }]}
            >
              <Text style={styles.applyBtnText}>
                Nəticələri göstər ({filteredProducts.length})
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 9,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3F6F8',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0E3149',
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#0E3149',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  trendSearchRow: {
    alignItems: 'center',
    gap: 6,
  },
  trendLabelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingRight: 2,
  },
  trendLabelText: { fontSize: 11.5, fontWeight: '700', color: '#64748B' },
  trendChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  trendChipText: { fontSize: 11.5, fontWeight: '600', color: '#334155' },
  scopeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scopeChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  scopeChipText: { fontSize: 12.5, fontWeight: '800', color: '#475569' },
  scopeChipTextActive: { color: '#FFFFFF' },
  catChipsRow: {
    gap: 7,
    paddingVertical: 1,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6.5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  catChipText: { fontSize: 12, fontWeight: '700', color: '#334155' },
  catChipTextActive: { color: '#FFFFFF' },
  activeFiltersRow: {
    gap: 6,
  },
  activeFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 999,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  activeFilterText: { fontSize: 11.5, fontWeight: '700', color: '#DC2626' },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    flexShrink: 0,
  },
  sortRow: { gap: 5 },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: 8,
  },
  sortChipText: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  listContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 12,
  },
  pairRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gridItem: {
    flex: 1,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    gap: 10,
  },
  emptyCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16.5, fontWeight: '800', color: '#0E3149' },
  emptySub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  resetBtn: {
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
  },
  resetBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14, 49, 73, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 34,
    gap: 16,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 18, fontWeight: '900', color: '#0E3149' },
  clearText: { fontSize: 14, fontWeight: '800' },
  filterGroupLabel: { fontSize: 13.5, fontWeight: '800', color: '#0E3149' },
  priceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  priceChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  priceChipText: { fontSize: 13, fontWeight: '700', color: '#334155' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: { fontSize: 14, fontWeight: '700', color: '#0E3149' },
  switchSub: { fontSize: 12, color: '#64748B' },
  applyBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  applyBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
