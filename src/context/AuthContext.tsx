import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCustomerOrders,
  isBrandApiConfigured,
  loginCustomer,
  registerCustomer,
} from '@/services/api';
import {
  BrandId,
  CustomerAddress,
  OrderRecord,
  QuoteRequest,
  UserProfile,
} from '@/types/store';

const USER_KEY = '@gd_user_profile_v1';
const ORDERS_KEY = '@gd_orders_v1';
const ADDRESS_KEY = '@gd_saved_address_v1';
const QUOTES_KEY = '@gd_quote_requests_v1';

interface AuthContextValue {
  user: UserProfile | null;
  orders: OrderRecord[];
  quotes: QuoteRequest[];
  savedAddress: CustomerAddress;
  signIn: (email: string, password: string, brand: BrandId) => Promise<void>;
  signUp: (
    payload: { name: string; email: string; phone: string; password: string },
    brand: BrandId
  ) => Promise<void>;
  signOut: () => Promise<void>;
  saveAddress: (address: CustomerAddress) => void;
  addOrder: (order: OrderRecord) => void;
  addQuoteRequest: (quote: QuoteRequest) => void;
}

const DEFAULT_ADDRESS: CustomerAddress = {
  fullName: '',
  phone: '+994 ',
  email: '',
  city: 'Bakı',
  district: 'Nərimanov',
  streetAddress: '',
  zipCode: 'AZ1000',
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [savedAddress, setSavedAddress] = useState<CustomerAddress>(DEFAULT_ADDRESS);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(USER_KEY),
      AsyncStorage.getItem(ORDERS_KEY),
      AsyncStorage.getItem(ADDRESS_KEY),
      AsyncStorage.getItem(QUOTES_KEY),
    ])
      .then(([uRaw, oRaw, aRaw, qRaw]) => {
        if (uRaw) setUser(JSON.parse(uRaw) as UserProfile);
        if (oRaw) setOrders(JSON.parse(oRaw) as OrderRecord[]);
        if (aRaw) setSavedAddress({ ...DEFAULT_ADDRESS, ...(JSON.parse(aRaw) as CustomerAddress) });
        if (qRaw) setQuotes(JSON.parse(qRaw) as QuoteRequest[]);
      })
      .catch(() => {});
  }, []);

  const signIn = useCallback(async (email: string, password: string, brand: BrandId) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      throw new Error('E-poçt və şifrəni daxil edin');
    }

    if (isBrandApiConfigured(brand)) {
      const result = await loginCustomer(brand, trimmedEmail, password);
      const profile: UserProfile = {
        id: result.user.id || String(Date.now()),
        name: result.user.name || trimmedEmail.split('@')[0],
        email: result.user.email || trimmedEmail,
        phone: result.user.phone || '',
        brandTokens: { [brand]: result.token },
        isDemo: false,
      };
      setUser(profile);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));

      // Attempt to pull customer orders from live API
      try {
        const remoteOrders = await fetchCustomerOrders(brand, result.token);
        if (remoteOrders.length > 0) {
          setOrders((prev) => {
            const next = [...remoteOrders, ...prev.filter((o) => o.source !== 'live_api')];
            AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(next)).catch(() => {});
            return next;
          });
        }
      } catch {
        // Ignore non-fatal order sync failures
      }
      return;
    }

    // Fallback demo sign-in when live API key is not configured yet
    const demoProfile: UserProfile = {
      id: `demo-${Date.now()}`,
      name: trimmedEmail.split('@')[0],
      email: trimmedEmail,
      phone: savedAddress.phone || '+994 50 000 00 00',
      isDemo: true,
    };
    setUser(demoProfile);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(demoProfile));
  }, [savedAddress.phone]);

  const signUp = useCallback(
    async (
      payload: { name: string; email: string; phone: string; password: string },
      brand: BrandId
    ) => {
      if (!payload.name.trim() || !payload.email.trim() || payload.password.length < 6) {
        throw new Error('Ad, e-poçt və minimum 6 simvollu şifrə tələb olunur');
      }

      if (isBrandApiConfigured(brand)) {
        const res = await registerCustomer(brand, payload);
        const profile: UserProfile = {
          id: String(Date.now()),
          name: payload.name.trim(),
          email: payload.email.trim(),
          phone: payload.phone.trim(),
          brandTokens: res.token ? { [brand]: res.token } : undefined,
          isDemo: false,
        };
        setUser(profile);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));
        return;
      }

      const demoProfile: UserProfile = {
        id: `demo-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        isDemo: true,
      };
      setUser(demoProfile);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(demoProfile));
    },
    []
  );

  const signOut = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(USER_KEY);
  }, []);

  const saveAddress = useCallback((address: CustomerAddress) => {
    setSavedAddress(address);
    AsyncStorage.setItem(ADDRESS_KEY, JSON.stringify(address)).catch(() => {});
  }, []);

  const addOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => {
      const next = [order, ...prev];
      AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addQuoteRequest = useCallback((quote: QuoteRequest) => {
    setQuotes((prev) => {
      const next = [quote, ...prev];
      AsyncStorage.setItem(QUOTES_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        orders,
        quotes,
        savedAddress,
        signIn,
        signUp,
        signOut,
        saveAddress,
        addOrder,
        addQuoteRequest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
