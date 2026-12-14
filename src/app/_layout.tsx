import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { BrandProvider } from '@/context/BrandContext';
import { CartProvider } from '@/context/CartContext';
import { CatalogProvider } from '@/context/CatalogContext';
import { ToastProvider } from '@/context/ToastContext';
import { WishlistProvider } from '@/context/WishlistContext';

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.documentElement.lang = 'az';
    document.documentElement.setAttribute('translate', 'no');
    document.documentElement.classList.add('notranslate');
    document.body.classList.add('notranslate');
    document.title = 'Güllərim & Decoria';

    if (!document.querySelector('meta[name="google"][content="notranslate"]')) {
      const meta = document.createElement('meta');
      meta.name = 'google';
      meta.content = 'notranslate';
      document.head.appendChild(meta);
    }
    if (!document.getElementById('gd-web-polish')) {
      const style = document.createElement('style');
      style.id = 'gd-web-polish';
      style.textContent = `*:focus:not(:focus-visible) { outline: none !important; }`;
      document.head.appendChild(style);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <BrandProvider>
        <CatalogProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <ToastProvider>
                  <StatusBar style="dark" />
                  <View style={styles.outer}>
                    <View style={styles.appFrame}>
                      <Stack screenOptions={{ headerShown: false }}>
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen
                          name="product/[id]"
                          options={{ animation: 'slide_from_right' }}
                        />
                        <Stack.Screen
                          name="checkout"
                          options={{
                            presentation: 'modal',
                            animation: 'slide_from_bottom',
                          }}
                        />
                        <Stack.Screen
                          name="auth"
                          options={{
                            presentation: 'modal',
                            animation: 'slide_from_bottom',
                          }}
                        />
                      </Stack>
                    </View>
                  </View>
                </ToastProvider>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </CatalogProvider>
      </BrandProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E9EEF2' : '#FFFFFF',
    alignItems: Platform.OS === 'web' ? 'center' : 'stretch',
  },
  appFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    backgroundColor: '#FFFFFF',
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#0E3149',
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.12,
          shadowRadius: 32,
          overflow: 'hidden',
        }
      : {}),
  },
});
