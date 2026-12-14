import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { BRANDS, BrandConfig } from '@/theme/brands';
import { BrandId } from '@/types/store';

const STORAGE_KEY = '@gd_active_brand_v1';

interface BrandContextValue {
  activeBrand: BrandId;
  brandConfig: BrandConfig;
  otherBrandConfig: BrandConfig;
  setActiveBrand: (brand: BrandId) => void;
  toggleBrand: () => void;
}

const BrandContext = createContext<BrandContextValue | null>(null);

export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [activeBrand, setActiveBrandState] = useState<BrandId>('gullerim');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'gullerim' || saved === 'decoria') {
          setActiveBrandState(saved);
        }
      })
      .catch(() => {});
  }, []);

  const setActiveBrand = useCallback((brand: BrandId) => {
    setActiveBrandState(brand);
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    AsyncStorage.setItem(STORAGE_KEY, brand).catch(() => {});
  }, []);

  const toggleBrand = useCallback(() => {
    setActiveBrand(activeBrand === 'gullerim' ? 'decoria' : 'gullerim');
  }, [activeBrand, setActiveBrand]);

  const brandConfig = BRANDS[activeBrand];
  const otherBrandConfig = BRANDS[activeBrand === 'gullerim' ? 'decoria' : 'gullerim'];

  return (
    <BrandContext.Provider
      value={{
        activeBrand,
        brandConfig,
        otherBrandConfig,
        setActiveBrand,
        toggleBrand,
      }}
    >
      {children}
    </BrandContext.Provider>
  );
}

export function useBrand() {
  const ctx = useContext(BrandContext);
  if (!ctx) throw new Error('useBrand must be used inside BrandProvider');
  return ctx;
}
