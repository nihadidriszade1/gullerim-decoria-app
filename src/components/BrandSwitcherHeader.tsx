import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { BRANDS } from '@/theme/brands';

interface BrandSwitcherHeaderProps {
  onOpenWhatsApp?: () => void;
  showSearchBar?: boolean;
}

export function BrandSwitcherHeader({
  onOpenWhatsApp,
  showSearchBar = true,
}: BrandSwitcherHeaderProps) {
  const insets = useSafeAreaInsets();
  const { activeBrand, brandConfig, setActiveBrand } = useBrand();
  const { savedAddress } = useAuth();

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: Math.max(insets.top, 10) + 6,
          backgroundColor: brandConfig.colors.surface,
          borderBottomColor: brandConfig.colors.border,
        },
      ]}
    >
      {/* Micro Delivery Location Strip */}
      <View style={styles.locationRow}>
        <Pressable
          onPress={() => router.push('/(tabs)/account')}
          style={styles.locationBtn}
        >
          <Ionicons
            name="location-sharp"
            size={13}
            color={brandConfig.colors.primary}
          />
          <Text style={styles.locationText} numberOfLines={1}>
            Çatdırılma: <Text style={styles.locationBold}>{savedAddress.city}, {savedAddress.district}</Text>
          </Text>
          <Ionicons name="chevron-down" size={13} color="#64748B" />
        </Pressable>

        <View
          style={[
            styles.deliveryTag,
            { backgroundColor: brandConfig.colors.primarySoft },
          ]}
        >
          <Ionicons
            name="flash"
            size={11}
            color={brandConfig.colors.primaryDark}
          />
          <Text
            style={[
              styles.deliveryTagText,
              { color: brandConfig.colors.primaryDark },
            ]}
          >
            {activeBrand === 'decoria' ? 'Pulsuz çatdırılma' : 'Eyni gün Bakı'}
          </Text>
        </View>
      </View>

      {/* Dual-Brand Switcher + WhatsApp Support */}
      <View style={styles.topRow}>
        <View style={styles.switcherTrack}>
          <Pressable
            onPress={() => setActiveBrand('gullerim')}
            style={[
              styles.switchPill,
              activeBrand === 'gullerim' && [
                styles.switchPillActive,
                { backgroundColor: BRANDS.gullerim.colors.primary },
              ],
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeBrand === 'gullerim' }}
          >
            <Ionicons
              name="leaf"
              size={15}
              color={
                activeBrand === 'gullerim' ? '#FFFFFF' : BRANDS.gullerim.colors.primary
              }
            />
            <Text
              style={[
                styles.switchText,
                activeBrand === 'gullerim' && styles.switchTextActive,
              ]}
            >
              Güllərim
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveBrand('decoria')}
            style={[
              styles.switchPill,
              activeBrand === 'decoria' && [
                styles.switchPillActive,
                { backgroundColor: BRANDS.decoria.colors.primary },
              ],
            ]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeBrand === 'decoria' }}
          >
            <Ionicons
              name="sparkles"
              size={15}
              color={
                activeBrand === 'decoria' ? '#FFFFFF' : BRANDS.decoria.colors.primary
              }
            />
            <Text
              style={[
                styles.switchText,
                activeBrand === 'decoria' && styles.switchTextActive,
              ]}
            >
              Decoria
            </Text>
          </Pressable>
        </View>

        {onOpenWhatsApp && (
          <Pressable
            onPress={onOpenWhatsApp}
            style={styles.waBtn}
            accessibilityLabel="WhatsApp dəstək"
          >
            <Ionicons name="logo-whatsapp" size={20} color="#0DC152" />
            <View style={styles.onlineDot} />
          </Pressable>
        )}
      </View>

      {showSearchBar && (
        <Pressable
          onPress={() => router.push('/(tabs)/catalog')}
          style={[
            styles.searchBar,
            {
              backgroundColor: '#F4F6F8',
              borderColor: brandConfig.colors.border,
            },
          ]}
        >
          <Ionicons name="search" size={18} color={brandConfig.colors.primary} />
          <Text style={styles.searchPlaceholder} numberOfLines={1}>
            {activeBrand === 'gullerim'
              ? 'Bitki, dibçək, buket və ya bağ məhsulu axtar...'
              : 'Epoksid saat, nərd, suvenir və ya dekor axtar...'}
          </Text>
          <View
            style={[
              styles.searchBadge,
              { backgroundColor: '#FFFFFF' },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={15}
              color={brandConfig.colors.heading}
            />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 9,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  locationText: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '500',
  },
  locationBold: {
    color: '#0E3149',
    fontWeight: '700',
  },
  deliveryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  deliveryTagText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switcherTrack: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#EFF3F6',
    borderRadius: 14,
    padding: 3.5,
    gap: 4,
  },
  switchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 11,
  },
  switchPillActive: {
    shadowColor: '#0E3149',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 2,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  switchTextActive: {
    color: '#FFFFFF',
  },
  waBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#EAFBF0',
    borderWidth: 1,
    borderColor: '#C5F2D5',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0DC152',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 7,
    paddingLeft: 13,
    paddingRight: 7,
    borderRadius: 13,
    borderWidth: 1,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
  },
  searchBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
});
