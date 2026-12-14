import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/data/fallbackCatalog';
import {
  fetchBrandCategories,
  fetchBrandProducts,
  isBrandApiConfigured,
} from '@/services/api';
import { ApiSyncStatus, BrandId, Category, Product } from '@/types/store';

interface CatalogContextValue {
  products: Product[];
  categories: Category[];
  syncStatus: ApiSyncStatus;
  refreshing: boolean;
  refreshCatalog: () => Promise<void>;
  getProductsByBrand: (brand: BrandId) => Product[];
  getCategoriesByBrand: (brand: BrandId) => Category[];
  getProductById: (id: string) => Product | undefined;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(FALLBACK_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);
  const [refreshing, setRefreshing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<ApiSyncStatus>({
    gullerim: isBrandApiConfigured('gullerim') ? 'loading' : 'fallback',
    decoria: isBrandApiConfigured('decoria') ? 'loading' : 'fallback',
  });

  const syncBrand = useCallback(async (brand: BrandId) => {
    if (!isBrandApiConfigured(brand)) {
      return {
        status: 'fallback' as const,
        products: FALLBACK_PRODUCTS.filter((p) => p.brand === brand),
        categories: FALLBACK_CATEGORIES.filter((c) => c.brand === brand),
      };
    }

    try {
      const [liveProducts, liveCategories] = await Promise.all([
        fetchBrandProducts(brand, { page: 1, perPage: 24 }),
        fetchBrandCategories(brand),
      ]);

      return {
        status: liveProducts.length > 0 ? ('live' as const) : ('fallback' as const),
        products:
          liveProducts.length > 0
            ? liveProducts
            : FALLBACK_PRODUCTS.filter((p) => p.brand === brand),
        categories:
          liveCategories.length > 0
            ? liveCategories
            : FALLBACK_CATEGORIES.filter((c) => c.brand === brand),
      };
    } catch {
      return {
        status: 'fallback' as const,
        products: FALLBACK_PRODUCTS.filter((p) => p.brand === brand),
        categories: FALLBACK_CATEGORIES.filter((c) => c.brand === brand),
      };
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    setRefreshing(true);
    try {
      const [gl, dc] = await Promise.all([
        syncBrand('gullerim'),
        syncBrand('decoria'),
      ]);
      setProducts([...gl.products, ...dc.products]);
      setCategories([...gl.categories, ...dc.categories]);
      setSyncStatus({
        gullerim: gl.status,
        decoria: dc.status,
        lastSyncedAt: new Date().toISOString(),
      });
    } finally {
      setRefreshing(false);
    }
  }, [syncBrand]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([syncBrand('gullerim'), syncBrand('decoria')])
      .then(([gl, dc]) => {
        if (cancelled) return;
        setProducts([...gl.products, ...dc.products]);
        setCategories([...gl.categories, ...dc.categories]);
        setSyncStatus({
          gullerim: gl.status,
          decoria: dc.status,
          lastSyncedAt: new Date().toISOString(),
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [syncBrand]);

  const getProductsByBrand = useCallback(
    (brand: BrandId) => products.filter((p) => p.brand === brand),
    [products]
  );

  const getCategoriesByBrand = useCallback(
    (brand: BrandId) => categories.filter((c) => c.brand === brand),
    [categories]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      categories,
      syncStatus,
      refreshing,
      refreshCatalog,
      getProductsByBrand,
      getCategoriesByBrand,
      getProductById,
    }),
    [
      products,
      categories,
      syncStatus,
      refreshing,
      refreshCatalog,
      getProductsByBrand,
      getCategoriesByBrand,
      getProductById,
    ]
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
